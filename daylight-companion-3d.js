/* Daylight Aira — VRM companion renderer.
 * Architecture inspired by OpenUltron Sentinel: isolate rendering concerns,
 * keep one state channel from the companion UI, pause rendering when hidden,
 * and never couple the avatar renderer to the planner/chat data layer.
 * The existing 2D companion remains the no-WebGL/reduced-motion fallback.
 */
(() => {
  if (window.__daylight3DCompanionInstalled) return;
  window.__daylight3DCompanionInstalled = true;

  const MODEL_URL = window.DAYLIGHT_AIRA_VRM_URL || '/public/models/Aira-Live-VRM0.vrm';
  const panel = document.getElementById('dl-chat-panel');
  const stage = panel?.querySelector('.dl-companion-stage');
  if (!panel || !stage) return;

  const style = document.createElement('style');
  style.textContent = [
    '.dl-3d-controls{display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap;width:min(100%,340px)}',
    '.dl-3d-controls button{border:1px solid #e2d8cb;border-radius:10px;background:#fffaf4;color:#62584d;padding:8px 12px;font-size:10px;cursor:pointer;transition:background .2s,border-color .2s}',
    '.dl-3d-controls button:hover{background:#fffefa;border-color:#cbb9a5}',
    '.dl-3d-controls button[aria-pressed="true"]{background:#292923;color:#fff;border-color:#292923}',
    '.dl-3d-controls button:focus-visible{outline:2px solid #a78da9;outline-offset:2px}',
    '.dl-3d-status{font-size:9px;color:#81766b;text-align:center;line-height:1.45;max-width:340px;min-height:1.4em}',
    '.dl-3d-view{display:none;width:min(100%,420px);height:clamp(300px,58vh,560px);max-height:58vh;min-height:300px;flex:0 1 auto;align-self:center;position:relative;border-radius:22px;overflow:hidden;background:radial-gradient(ellipse at 50% 34%,#f3eef7 0,#e9e3ef 48%,#e7dfd7 100%);touch-action:none;box-shadow:inset 0 0 34px #fff8}',
    '.dl-3d-view.is-active{display:block}',
    '.dl-3d-view canvas{display:block;width:100%;height:100%;outline:none}',
    '.dl-3d-view .dl-3d-loading{position:absolute;inset:auto 10px 10px;text-align:center;color:#76695d;font-size:10px;pointer-events:none;text-shadow:0 1px 4px #fff}',
    '.dl-3d-view .dl-3d-loading:empty{display:none}',
    '.dl-3d-view .dl-3d-hint{position:absolute;top:9px;left:0;right:0;text-align:center;color:#897c8b;font-size:9px;pointer-events:none;opacity:.8}',
    '#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-companion-art{display:none}',
    '#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-3d-view{display:block}',
    '#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-3d-status{color:#746978}',
    '@media(max-width:700px){#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode{grid-template-rows:auto minmax(0,1fr) auto auto}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage{grid-column:1;grid-row:2;display:grid;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(220px,1fr) auto auto auto;gap:8px;justify-items:center;align-content:stretch;padding:10px 12px;overflow:auto}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode #dl-chat-messages{grid-column:1;grid-row:3;min-height:0}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-chat-compose{grid-column:1;grid-row:4}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-3d-view{grid-column:1;grid-row:1;width:min(100%,420px)!important;max-width:420px;height:100%;min-height:220px;max-height:none;align-self:stretch}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-companion-copy{grid-column:1;grid-row:2;text-align:center}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-3d-controls{grid-column:1;grid-row:3;justify-content:center}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-companion-voice{grid-column:1;grid-row:4;width:min(100%,420px);gap:5px;grid-template-columns:minmax(0,1fr) auto auto}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode #dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-companion-voice small{display:none}#dl-chat-panel.dl-companion-mode.dl-companion-3d-mode .dl-companion-stage.dl-showing-3d .dl-3d-status{display:block}}',
    '',
    '@media(max-width:380px){.dl-3d-view{width:100%;min-height:190px}}',
    '@media(prefers-reduced-motion:reduce){.dl-3d-view canvas{scroll-behavior:auto}}'
  ].join('');
  document.head.appendChild(style);

  const controls = document.createElement('div');
  controls.className = 'dl-3d-controls';
  controls.innerHTML = '<button type="button" id="dl-3d-toggle" aria-pressed="false">Load 3D Aira</button><button type="button" id="dl-3d-reset">Reset view</button>';
  const view = document.createElement('div');
  view.className = 'dl-3d-view';
  view.setAttribute('role', 'img');
  view.setAttribute('aria-label', 'Aira 3D anime companion. Drag to turn her, scroll to zoom.');
  const hint = document.createElement('div');
  hint.className = 'dl-3d-hint';
  hint.textContent = 'DRAG TO TURN · SCROLL TO ZOOM';
  const status = document.createElement('div');
  status.className = 'dl-3d-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Optional 3D avatar · your existing companion remains available.';
  const loading = document.createElement('div');
  loading.className = 'dl-3d-loading';
  view.append(hint, loading);
  const voice = stage.querySelector('.dl-companion-voice');
  stage.insertBefore(view, voice || null);
  stage.insertBefore(controls, voice || null);
  stage.insertBefore(status, voice || null);

  const toggle = controls.querySelector('#dl-3d-toggle');
  const reset = controls.querySelector('#dl-3d-reset');
  let THREE = null, VRMUtils = null;
  let renderer = null, scene = null, camera = null, avatar = null, clock = null;
  let raf = 0, resizeObserver = null, loaded = false, loadingPromise = null, autoLoadStarted = false;
  let bounds = null, cameraDistance = 3.2, userZoom = 1, drag = null;
  let mood = stage.dataset.mood || 'idle', elapsed = 0, reducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let bones = null, expressions = null, expressionNames = [];
  const expressionTargets = { idle: {}, listening: { relaxed: 0.08 }, thinking: { relaxed: 0.14 }, speaking: {}, happy: { happy: 0.42 }, celebrating: { happy: 0.68 }, empathetic: { sad: 0.2, relaxed: 0.12 }, curious: { surprised: 0.22 } };
  const baseRotations = new Map();
  const setStatus = message => { status.textContent = message; loading.textContent = message; };

  function setExpression(name, value) {
    if (!expressions || !expressionNames.includes(name)) return;
    try { expressions.setValue(name, value); } catch (_) {}
  }

  function captureBones() {
    if (!avatar?.humanoid) return;
    const names = ['head', 'neck', 'spine', 'chest', 'leftUpperArm', 'rightUpperArm'];
    bones = {};
    names.forEach(name => {
      const node = avatar.humanoid.getNormalizedBoneNode?.(name);
      if (!node) return;
      bones[name] = node;
      baseRotations.set(name, { x: node.rotation.x, y: node.rotation.y, z: node.rotation.z });
    });
  }

  function fitCamera() {
    if (!camera || !bounds || !THREE) return;
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const height = Math.max(size.y, 1);
    const width = Math.max(size.x, 0.35);
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * Math.max(camera.aspect, 0.2));
    const fitHeight = height / (2 * Math.tan(verticalFov / 2) * 0.88);
    const fitWidth = width / (2 * Math.tan(horizontalFov / 2) * 0.82);
    cameraDistance = Math.max(fitHeight, fitWidth, height * 1.15) * 1.22;
    const distance = cameraDistance * userZoom;
    camera.position.set(center.x, center.y + height * 0.025, center.z + distance);
    camera.near = Math.max(0.01, height / 100);
    camera.far = Math.max(40, distance + height * 8);
    camera.updateProjectionMatrix();
    camera.lookAt(center.x, center.y, center.z);
  }

  function resetCamera() {
    if (!camera || !avatar || !THREE) return;
    userZoom = 1;
    avatar.scene.rotation.y = Math.PI;
    if (bounds) fitCamera();
    setStatus('View reset · drag to turn Aira and scroll to zoom.');
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = Math.max(1, view.clientWidth);
    const height = Math.max(1, view.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    fitCamera();
  }

  function applyMood(delta) {
    if (!avatar) return;
    const t = elapsed;
    const idle = reducedMotion ? 0 : 1;
    const target = expressionTargets[mood] || expressionTargets.idle;
    ['happy', 'sad', 'relaxed', 'surprised'].forEach(name => setExpression(name, target[name] || 0));

    if (bones) {
      const head = bones.head, neck = bones.neck, spine = bones.spine;
      const headBase = baseRotations.get('head');
      const neckBase = baseRotations.get('neck');
      const spineBase = baseRotations.get('spine');
      const isThinking = mood === 'thinking';
      const isListening = mood === 'listening';
      const isSpeaking = mood === 'speaking';
      if (head && headBase) {
        const nod = isThinking ? 0.055 : isListening ? -0.035 : 0;
        head.rotation.x = headBase.x + Math.sin(t * (isSpeaking ? 3.4 : 1.15)) * (isSpeaking ? 0.025 : 0.012) * idle + nod;
        head.rotation.y = headBase.y + Math.sin(t * 0.55) * 0.055 * idle + (mood === 'curious' ? 0.13 : 0);
        head.rotation.z = headBase.z + Math.sin(t * 0.72) * 0.018 * idle + (mood === 'empathetic' ? 0.045 : 0);
      }
      if (neck && neckBase) {
        neck.rotation.x = neckBase.x + Math.sin(t * 1.1) * 0.012 * idle;
        neck.rotation.y = neckBase.y + Math.sin(t * 0.45) * 0.018 * idle;
      }
      if (spine && spineBase) {
        spine.rotation.x = spineBase.x + Math.sin(t * 0.9) * 0.009 * idle;
      }
    }

    const speaking = mood === 'speaking';
    const mouthCycle = speaking && !reducedMotion ? (Math.sin(t * 12) + 1) / 2 : 0;
    setExpression('aa', mouthCycle * 0.48);
    setExpression('ih', speaking ? Math.max(0, Math.sin(t * 12 + 1.4)) * 0.18 : 0);
    setExpression('ou', speaking ? Math.max(0, Math.sin(t * 12 + 2.8)) * 0.22 : 0);
    const blinkPhase = t % 4.8;
    const blink = !reducedMotion && (blinkPhase > 4.56 ? Math.sin((blinkPhase - 4.56) / 0.24 * Math.PI) : 0);
    setExpression('blink', blink);
  }

  function animate() {
    if (!renderer || !scene || !camera || !panel.classList.contains('dl-companion-mode') || !stage.classList.contains('dl-showing-3d')) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(animate);
    const delta = Math.min(clock?.getDelta?.() || 1 / 60, 1 / 30);
    elapsed += delta;
    if (avatar) {
      applyMood(delta);
      avatar.update(delta);
    }
    renderer.render(scene, camera);
  }

  function startLoop() {
    if (loaded && !raf && !document.hidden && !reducedMotion) raf = requestAnimationFrame(animate);
    else if (loaded && !raf && !document.hidden) raf = requestAnimationFrame(animate);
  }

  async function loadModel() {
    if (loaded) return;
    if (loadingPromise) return loadingPromise;
    loadingPromise = (async () => {
      setStatus('Loading Aira’s 3D avatar…');
      toggle.disabled = true;
      try {
        const [threeModule, loaderModule, vrmModule] = await Promise.all([
          import('three'),
          import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js?external=three'),
          import('https://esm.sh/@pixiv/three-vrm@3.3.0?external=three')
        ]);
        THREE = threeModule;
        VRMUtils = vrmModule.VRMUtils;
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xeee9f4);
        clock = new THREE.Clock();
        camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.domElement.setAttribute('aria-hidden', 'true');
        view.insertBefore(renderer.domElement, hint);
        scene.add(new THREE.HemisphereLight(0xfff8f0, 0x8d7896, 2.1));
        const key = new THREE.DirectionalLight(0xfff1e6, 2.5);
        key.position.set(1.8, 2.8, 4);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xc9d8ff, 0.85);
        fill.position.set(-3, 1.2, -2);
        scene.add(fill);

        const { GLTFLoader } = loaderModule;
        const loader = new GLTFLoader();
        loader.register(parser => new vrmModule.VRMLoaderPlugin(parser));
        const gltf = await loader.loadAsync(MODEL_URL);
        avatar = gltf.userData.vrm;
        if (!avatar) throw new Error('This file does not contain a compatible VRM avatar.');
        VRMUtils.removeUnnecessaryVertices?.(gltf.scene);
        VRMUtils.combineSkeletons?.(gltf.scene);
        avatar.scene.rotation.y = Math.PI;
        scene.add(avatar.scene);
        avatar.scene.updateMatrixWorld(true);
        bounds = new THREE.Box3().setFromObject(avatar.scene);
        if (!Number.isFinite(bounds.min.y) || bounds.getSize(new THREE.Vector3()).y < 0.2) {
          throw new Error('Aira’s model loaded, but its body bounds could not be measured.');
        }
        expressions = avatar.expressionManager || null;
        expressionNames = expressions?.expressionMap ? Object.keys(expressions.expressionMap) : [];
        captureBones();
        fitCamera();
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(view);
        loaded = true;
        toggle.disabled = false;
        toggle.textContent = 'Switch to 2D';
        toggle.setAttribute('aria-pressed', 'true');
        setStatus('Aira is here · drag to turn her, scroll to zoom.');
        startLoop();
      } catch (error) {
        const message = error?.message || String(error);
        renderer?.dispose?.();
        renderer?.domElement?.remove?.();
        renderer = null;
        scene = null;
        camera = null;
        avatar = null;
        bounds = null;
        expressions = null;
        expressionNames = [];
        window.__daylightAiraError = message;
        console.error('[Daylight Aira] 3D initialization failed:', error);
        const isMissing = /404|not found/i.test(message);
        setStatus(isMissing
          ? 'Aira’s model request failed at /models/Aira-Live-VRM0.vrm. Check the deployed asset response.'
          : 'Aira 3D initialization failed: ' + message + '. Check the browser console for details.');
        throw error;
      } finally {
        toggle.disabled = false;
        loadingPromise = null;
      }
    })();
    return loadingPromise;
  }

  function show2D() {
    stage.classList.remove('dl-showing-3d');
    panel.classList.remove('dl-companion-3d-mode');
    toggle.textContent = loaded ? 'Switch to 3D' : 'Load 3D Aira';
    toggle.setAttribute('aria-pressed', 'false');
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function show3D() {
    stage.classList.add('dl-showing-3d');
    panel.classList.add('dl-companion-3d-mode');
    if (loaded) {
      toggle.textContent = 'Switch to 2D';
      toggle.setAttribute('aria-pressed', 'true');
      resize();
      startLoop();
      return Promise.resolve();
    }
    return loadModel().then(() => {
      if (loaded && panel.classList.contains('dl-companion-mode')) {
        resize();
        startLoop();
      }
    });
  }

  toggle.addEventListener('click', async () => {
    if (stage.classList.contains('dl-showing-3d')) {
      show2D();
      return;
    }
    try {
      await show3D();
    } catch (_) {
      stage.classList.remove('dl-showing-3d');
      panel.classList.remove('dl-companion-3d-mode');
      toggle.setAttribute('aria-pressed', 'false');
      toggle.textContent = 'Retry 3D Aira';
    }
  });

  reset.addEventListener('click', resetCamera);
  view.addEventListener('pointerdown', event => {
    if (!loaded || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, rotation: avatar.scene.rotation.y };
    view.setPointerCapture?.(event.pointerId);
  });
  view.addEventListener('pointermove', event => {
    if (!drag || !avatar) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    avatar.scene.rotation.y = drag.rotation + dx * 0.008;
    const head = bones?.head;
    const base = baseRotations.get('head');
    if (head && base) head.rotation.x = base.x + Math.max(-0.12, Math.min(0.12, dy * 0.002));
  });
  view.addEventListener('pointerup', () => { drag = null; });
  view.addEventListener('pointercancel', () => { drag = null; });
  view.addEventListener('wheel', event => {
    if (!loaded || !camera) return;
    event.preventDefault();
    userZoom = Math.max(0.72, Math.min(1.8, userZoom + Math.sign(event.deltaY) * 0.07));
    fitCamera();
  }, { passive: false });

  const moodObserver = new MutationObserver(() => {
    const next = stage.dataset.mood || 'idle';
    if (next !== mood) mood = next;
  });
  moodObserver.observe(stage, { attributes: true, attributeFilter: ['data-mood'] });
  const panelObserver = new MutationObserver(() => {
    if (panel.classList.contains('dl-companion-mode')) {
      if (!autoLoadStarted && !loaded && !loadingPromise) {
        autoLoadStarted = true;
        show3D().catch(() => {
          stage.classList.remove('dl-showing-3d');
          panel.classList.remove('dl-companion-3d-mode');
          toggle.setAttribute('aria-pressed', 'false');
          toggle.textContent = 'Retry 3D Aira';
        });
      } else if (stage.classList.contains('dl-showing-3d')) {
        resize();
        startLoop();
      }
    } else {
      autoLoadStarted = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
  });
  panelObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });
  // Entering companion mode should bring up the real VRM avatar automatically.
  // Keep a single attempt per visit so a failed load never creates a retry loop.
  const companionObserver = new MutationObserver(() => {
    if (panel.classList.contains('dl-companion-mode')) {
      if (!autoAttempted && !stage.classList.contains('dl-showing-3d')) {
        autoAttempted = true;
        show3D().catch(() => {
          stage.classList.remove('dl-showing-3d');
          panel.classList.remove('dl-companion-3d-mode');
          toggle.setAttribute('aria-pressed', 'false');
          toggle.textContent = 'Retry 3D Aira';
        });
      }
    } else {
      autoAttempted = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
  });
  companionObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!document.hidden) startLoop();
  });
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', () => {
    if (raf) cancelAnimationFrame(raf);
    moodObserver.disconnect();
    panelObserver.disconnect();
    companionObserver.disconnect();
    resizeObserver?.disconnect();
    renderer?.dispose?.();
    renderer?.forceContextLoss?.();
  }, { once: true });
})();