/* Aira's lazy-loaded, browser-local VRM companion renderer. */
(() => {
  const frame = document.getElementById('dl-companion-avatar');
  const canvas = document.getElementById('dl-companion-vrm');
  const loadButton = document.getElementById('dl-companion-vrm-status');
  const panel = document.getElementById('dl-chat-panel');
  const stage = document.querySelector('.dl-companion-stage');
  if (!frame || !canvas || !loadButton || !panel || !stage) return;

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.vrm,model/gltf-binary';
  fileInput.hidden = true;
  fileInput.setAttribute('aria-label', 'Choose your Aira VRM file');
  frame.appendChild(fileInput);

  let modulesPromise;
  let renderer;
  let scene;
  let camera;
  let vrm;
  let vrmUtils;
  let headBone;
  let headRest;
  let rootRestY = 0;
  let rootRestYaw = 0;
  let resizeObserver;
  let animationFrame = 0;
  let lastFrame = 0;
  let nextBlink = 0;
  let blinkStarted = 0;
  let speech = { active: false, text: '', started: 0, index: 0, boundaryAt: 0, hasBoundary: false };
  let currentVowel = '';

  const modelKey = () => {
    const userId = window.DaylightAIContext?.getUserId?.() || window.cloudUser?.id || 'guest';
    return `aira-vrm-${userId}`;
  };

  function setLoadButton(message, disabled = false) {
    loadButton.textContent = message;
    loadButton.disabled = disabled;
    loadButton.title = disabled ? 'Aira is loading in this browser.' : 'Choose your VRM. Aira stays in this browser only.';
  }

  function isCompanionVisible() {
    return panel.classList.contains('open') && panel.classList.contains('dl-companion-mode') && !document.hidden;
  }

  function openModelStore() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('This browser does not support local avatar storage.'));
      const request = indexedDB.open('daylight-aira-avatar', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('avatars', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open local avatar storage.'));
    });
  }

  async function readSavedModel() {
    const db = await openModelStore();
    return new Promise((resolve, reject) => {
      const request = db.transaction('avatars', 'readonly').objectStore('avatars').get(modelKey());
      request.onsuccess = () => resolve(request.result?.bytes || null);
      request.onerror = () => reject(request.error || new Error('Could not read the saved avatar.'));
      db.close();
    });
  }

  async function saveModel(bytes) {
    const db = await openModelStore();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('avatars', 'readwrite');
      transaction.objectStore('avatars').put({ id: modelKey(), bytes, savedAt: Date.now() });
      transaction.oncomplete = () => { db.close(); resolve(); };
      transaction.onerror = () => { db.close(); reject(transaction.error || new Error('Could not save the avatar locally.')); };
      transaction.onabort = () => { db.close(); reject(transaction.error || new Error('Local avatar storage was full.')); };
    });
  }

  async function loadModules() {
    if (!modulesPromise) {
      modulesPromise = Promise.all([
        import('three'),
        import('three/addons/loaders/GLTFLoader.js'),
        import('@pixiv/three-vrm')
      ]).then(([THREE, loaderModule, vrmModule]) => ({ THREE, GLTFLoader: loaderModule.GLTFLoader, ...vrmModule }))
        .catch(error => { modulesPromise = null; throw error; });
    }
    return modulesPromise;
  }

  function sizeRenderer() {
    if (!renderer || !camera || !frame.isConnected) return;
    const rect = frame.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function setExpression(name, value) {
    try {
      if (vrm?.expressionManager) vrm.expressionManager.setValue(name, value);
    } catch (_error) {
      // VRM models can omit optional expressions such as visemes.
    }
  }

  function vowelAt(text, index) {
    const sample = String(text || '').slice(Math.max(0, index), Math.max(0, index) + 5).toLowerCase();
    for (const character of sample) {
      if (character === 'a') return 'aa';
      if (character === 'e') return 'ee';
      if (character === 'i' || character === 'y') return 'ih';
      if (character === 'o') return 'oh';
      if (character === 'u') return 'ou';
    }
    return '';
  }

  function mouthWeight(now) {
    if (!speech.active) return 0;
    let index = Math.floor((now - speech.started) / 115);
    if (speech.hasBoundary) {
      const wordEndOffset = speech.text.slice(speech.index).search(/\s/);
      const wordEnd = wordEndOffset < 0 ? speech.text.length : speech.index + wordEndOffset;
      const estimatedIndex = speech.index + Math.floor((now - speech.boundaryAt) / 110);
      index = Math.min(estimatedIndex, Math.max(speech.index, wordEnd - 1));
    }
    const vowel = vowelAt(speech.text, index);
    currentVowel = vowel;
    return vowel ? 0.62 : (Math.sin(now / 80) > 0.05 ? 0.16 : 0.02);
  }

  function updateFace(now) {
    const mood = stage.dataset.mood || 'idle';
    const happy = mood === 'happy' || mood === 'celebrating';
    setExpression('happy', happy ? (mood === 'celebrating' ? 0.75 : 0.45) : 0);
    setExpression('sad', mood === 'empathetic' ? 0.22 : 0);
    setExpression('relaxed', mood === 'idle' || mood === 'listening' ? 0.12 : 0);

    let blink = 0;
    if (now >= nextBlink) {
      if (!blinkStarted) blinkStarted = now;
      const elapsed = now - blinkStarted;
      blink = elapsed < 90 ? Math.sin((elapsed / 90) * Math.PI) : 0;
      if (elapsed >= 100) {
        blinkStarted = 0;
        nextBlink = now + 2600 + Math.random() * 2400;
      }
    }
    setExpression('blink', blink);

    const visemeNames = ['aa', 'ih', 'ou', 'ee', 'oh'];
    const weight = mouthWeight(now);
    for (const name of visemeNames) setExpression(name, name === currentVowel ? weight : 0);

    if (headBone && headRest) {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const idleYaw = reduceMotion ? 0 : Math.sin(now / 2900) * 0.025;
      const moodTilt = mood === 'listening' ? -0.035 : mood === 'curious' ? 0.045 : mood === 'thinking' ? -0.025 : 0;
      headBone.rotation.set(headRest.x + (reduceMotion ? 0 : Math.sin(now / 3500) * 0.012), headRest.y + idleYaw, headRest.z + moodTilt);
    }
    if (vrm?.scene) {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      vrm.scene.position.y = rootRestY + (reduceMotion ? 0 : Math.sin(now / 950) * 0.009);
      vrm.scene.rotation.y = rootRestYaw + (reduceMotion ? 0 : Math.sin(now / 3900) * 0.018);
    }
  }

  function render(now) {
    animationFrame = 0;
    if (!vrm || !isCompanionVisible()) return;
    if (now - lastFrame < 1000 / 24) {
      animationFrame = requestAnimationFrame(render);
      return;
    }
    const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 24;
    lastFrame = now;
    updateFace(now);
    vrm.update(delta);
    renderer.render(scene, camera);
    animationFrame = requestAnimationFrame(render);
  }

  function startRendering() {
    if (!vrm || animationFrame || !isCompanionVisible()) return;
    lastFrame = 0;
    animationFrame = requestAnimationFrame(render);
  }

  function stopRendering() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastFrame = 0;
  }

  async function loadAira(bytes) {
    if (vrm) {
      stopRendering();
      scene?.remove(vrm.scene);
      vrmUtils?.deepDispose(vrm.scene);
      renderer?.dispose();
      renderer = null;
      scene = null;
      camera = null;
      vrm = null;
      headBone = null;
      headRest = null;
    }
    if (frame.dataset.loading === 'true') return false;
    frame.dataset.loading = 'true';
    setLoadButton('Loading Aira…', true);
    try {
      const { THREE, GLTFLoader, VRMLoaderPlugin, VRMUtils } = await loadModules();
      vrmUtils = VRMUtils;
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
      const fill = new THREE.HemisphereLight(0xe8e1f4, 0x877481, 1.6);
      const key = new THREE.DirectionalLight(0xfff4ea, 2.2);
      key.position.set(-1.5, 2.2, 3);
      const rim = new THREE.DirectionalLight(0xb5a6ff, 1.15);
      rim.position.set(1.5, 1.4, -2);
      scene.add(fill, key, rim);

      const loader = new GLTFLoader();
      loader.crossOrigin = 'anonymous';
      loader.register(parser => new VRMLoaderPlugin(parser));
      const gltf = await loader.parseAsync(bytes, '');
      vrm = gltf.userData.vrm;
      if (!vrm) throw new Error('The VRM loader did not find a humanoid avatar.');
      VRMUtils.rotateVRM0(vrm);
      VRMUtils.removeUnnecessaryVertices(gltf.scene);
      VRMUtils.combineSkeletons(gltf.scene);
      VRMUtils.combineMorphs(vrm);
      vrm.scene.traverse(object => { object.frustumCulled = false; });
      scene.add(vrm.scene);
      vrm.scene.updateMatrixWorld(true);

      const bounds = new THREE.Box3().setFromObject(vrm.scene);
      const fullHeight = Math.max(0.1, bounds.max.y - bounds.min.y);
      headBone = vrm.humanoid?.getNormalizedBoneNode('head') || null;
      if (headBone) {
        headBone.updateWorldMatrix(true, false);
        const headPosition = headBone.getWorldPosition(new THREE.Vector3());
        const focusY = headPosition.y - fullHeight * 0.27;
        const visibleHeight = fullHeight * 0.66;
        const distance = visibleHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
        camera.position.set(0, focusY, Math.max(0.65, distance));
        camera.lookAt(0, focusY, 0);
        headRest = headBone.rotation.clone();
      } else {
        const center = bounds.getCenter(new THREE.Vector3());
        camera.position.set(0, center.y, fullHeight * 1.7);
        camera.lookAt(0, center.y, 0);
      }
      rootRestY = vrm.scene.position.y;
      rootRestYaw = vrm.scene.rotation.y;
      nextBlink = performance.now() + 1500;
      frame.classList.add('is-loaded');
      sizeRenderer();
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(sizeRenderer);
        resizeObserver.observe(frame);
      } else {
        window.removeEventListener('resize', sizeRenderer);
        window.addEventListener('resize', sizeRenderer);
      }
      setLoadButton('Change Aira');
      startRendering();
      return true;
    } catch (error) {
      console.warn('Aira 3D companion could not load; using the illustrated fallback.', error);
      setLoadButton('Try Aira VRM again');
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
      vrm = null;
      return false;
    } finally {
      frame.dataset.loading = 'false';
    }
  }

  async function openCompanion() {
    if (vrm) return startRendering();
    if (frame.dataset.loading === 'true') return;
    try {
      const savedBytes = await readSavedModel();
      if (savedBytes) {
        const loaded = await loadAira(savedBytes);
        if (loaded) return;
      }
    } catch (error) {
      console.info('No Aira VRM is saved in this browser yet.', error);
    }
    setLoadButton('Choose Aira VRM');
  }

  loadButton.addEventListener('click', () => {
    if (!frame.dataset.loading || frame.dataset.loading === 'false') fileInput.click();
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      setLoadButton('VRM must be under 40 MB');
      return;
    }
    try {
      const bytes = await file.arrayBuffer();
      if (await loadAira(bytes)) {
        try { await saveModel(bytes); }
        catch (error) { console.info('Aira loaded, but this browser could not save a local copy.', error); }
      }
    } catch (error) {
      console.warn('Could not read the selected Aira VRM.', error);
      setLoadButton('Choose Aira VRM');
    }
  });

  window.addEventListener('daylight:companion-open', openCompanion);
  window.addEventListener('daylight:companion-close', stopRendering);
  window.addEventListener('daylight:companion-speech', event => {
    const detail = event.detail || {};
    if (detail.type === 'start') {
      speech = { active: true, text: String(detail.text || ''), started: performance.now(), index: 0, boundaryAt: 0, hasBoundary: false };
    } else if (detail.type === 'boundary' && speech.active && Number.isFinite(detail.charIndex)) {
      speech.index = detail.charIndex;
      speech.boundaryAt = performance.now();
      speech.hasBoundary = true;
    } else if (detail.type === 'end') {
      speech.active = false;
      speech.text = '';
      currentVowel = '';
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRendering();
    else startRendering();
  });
})();
