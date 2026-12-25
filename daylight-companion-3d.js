/* Optional VRoid/VRM 3D layer for the existing Daylight companion.
 * The 2D companion remains the safe fallback. Place the user's licensed
 * VRM 0 export at public/models/Aira-Live-VRM0.vrm (served at /models/Aira-Live-VRM0.vrm) (or override the URL below).
 */
(() => {
  if (window.__daylight3DCompanionInstalled) return;
  window.__daylight3DCompanionInstalled = true;

  const MODEL_URL = window.DAYLIGHT_AIRA_VRM_URL || '/public/models/Aira-Live-VRM0.vrm';
  const panel = document.getElementById('dl-chat-panel');
  const stage = panel?.querySelector('.dl-companion-stage');
  if (!panel || !stage) return;

  const style = document.createElement('style');
  style.textContent = `
    .dl-3d-controls{display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap;width:min(100%,340px)}
    .dl-3d-controls button{border:1px solid #e2d8cb;border-radius:10px;background:#fffaf4;color:#62584d;padding:7px 10px;font-size:10px}
    .dl-3d-controls button[aria-pressed="true"]{background:#292923;color:#fff;border-color:#292923}
    .dl-3d-status{font-size:9px;color:#81766b;text-align:center;line-height:1.45;max-width:340px}
    .dl-3d-view{display:none;width:min(100%,360px);height:390px;max-height:48vh;min-height:220px;position:relative;border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 50% 35%,#eee9f4,#e9e3d8);touch-action:pan-y}
    .dl-3d-view.is-active{display:block}.dl-3d-view canvas{display:block;width:100%;height:100%}
    .dl-3d-view .dl-3d-loading{position:absolute;inset:auto 10px 10px;text-align:center;color:#76695d;font-size:10px;pointer-events:none}
    .dl-companion-stage.dl-showing-3d .dl-companion-art{display:none}
    .dl-companion-stage.dl-showing-3d .dl-3d-view{display:block}
    @media(max-width:700px){.dl-3d-view{width:100%;height:148px;min-height:148px;max-height:148px;grid-column:1;grid-row:1/3}.dl-companion-stage.dl-showing-3d .dl-companion-art{display:none}.dl-companion-stage.dl-showing-3d .dl-companion-copy{grid-column:2;grid-row:1}.dl-companion-stage.dl-showing-3d .dl-3d-controls{grid-column:2;grid-row:2;justify-content:flex-start}.dl-companion-stage.dl-showing-3d .dl-3d-status{display:none}}
    @media(prefers-reduced-motion:reduce){.dl-3d-view canvas{scroll-behavior:auto}}
  `;
  document.head.appendChild(style);

  const controls = document.createElement('div');
  controls.className = 'dl-3d-controls';
  controls.innerHTML = '<button type="button" id="dl-3d-toggle" aria-pressed="false">Load 3D Aira</button><button type="button" id="dl-3d-reset">Reset view</button>';
  const view = document.createElement('div');
  view.className = 'dl-3d-view';
  view.setAttribute('role', 'img');
  view.setAttribute('aria-label', 'Aira 3D VRM character viewer');
  const status = document.createElement('div');
  status.className = 'dl-3d-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = '3D model is optional. The companion works normally without it.';
  const loading = document.createElement('div');
  loading.className = 'dl-3d-loading';
  loading.textContent = 'Aira 3D viewer is ready when the model is installed.';
  view.appendChild(loading);
  const voice = stage.querySelector('.dl-companion-voice');
  stage.insertBefore(view, voice || null);
  stage.insertBefore(controls, voice || null);
  stage.insertBefore(status, voice || null);

  const toggle = controls.querySelector('#dl-3d-toggle');
  let renderer, scene, camera, avatar, clock, raf = 0, resizeObserver, loaded = false, loadingPromise;
  let THREE, VRMUtils;
  const setStatus = message => { status.textContent = message; loading.textContent = message; };
  function resetCamera() {
    if (!camera || !avatar) return;
    const humanoid = avatar.humanoid;
    const head = humanoid?.getNormalizedBoneNode?.('head');
    const hips = humanoid?.getNormalizedBoneNode?.('hips');
    const target = head ? head.position.clone() : (hips ? hips.position.clone().add(new THREE.Vector3(0, 0.8, 0)) : new THREE.Vector3(0, 1.35, 0));
    camera.position.set(target.x, target.y + 0.05, 3.2);
    camera.lookAt(target.x, target.y, target.z);
  }
  function resize() {
    if (!renderer || !camera) return;
    const w = Math.max(1, view.clientWidth), h = Math.max(1, view.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function animate() {
    if (!renderer || !scene || !camera || !panel.classList.contains('dl-companion-mode') || !stage.classList.contains('dl-showing-3d')) { raf = 0; return; }
    raf = requestAnimationFrame(animate);
    const delta = Math.min(clock?.getDelta?.() || 1 / 60, 1 / 30);
    if (avatar) avatar.update(delta);
    renderer.render(scene, camera);
  }
  async function loadModel() {
    if (loaded) return;
    if (loadingPromise) return loadingPromise;
    loadingPromise = (async () => {
      setStatus('Loading the 3D viewer…');
      try {
        const [threeModule, loaderModule, vrmModule] = await Promise.all([
          import('https://esm.sh/three@0.170.0'),
          import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),
          import('https://esm.sh/@pixiv/three-vrm@3.3.0?external=three')
        ]);
        THREE = threeModule;
        const { GLTFLoader } = loaderModule;
        VRMUtils = vrmModule.VRMUtils;
        scene = new THREE.Scene();
        clock = new THREE.Clock();
        scene.background = new THREE.Color(0xeee9f4);
        camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        view.insertBefore(renderer.domElement, loading);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x9b8aa5, 2));
        const key = new THREE.DirectionalLight(0xffffff, 2.1);
        key.position.set(1, 2, 3); scene.add(key);
        const loader = new GLTFLoader();
        loader.register(parser => new vrmModule.VRMLoaderPlugin(parser));
        const gltf = await loader.loadAsync(MODEL_URL);
        avatar = gltf.userData.vrm;
        if (!avatar) throw new Error('The selected file did not contain a VRM avatar.');
        VRMUtils.removeUnnecessaryVertices?.(gltf.scene);
        VRMUtils.combineSkeletons?.(gltf.scene);
        scene.add(avatar.scene);
        avatar.scene.rotation.y = Math.PI;
        resetCamera();
        resize();
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(view);
        loaded = true;
        toggle.textContent = '2D companion';
        toggle.setAttribute('aria-pressed', 'true');
        setStatus('Aira 3D loaded. Camera and microphone permissions are not needed for this viewer.');
        if (!raf) animate();
      } catch (error) {
        const message = error?.message || String(error);
        if (message.includes('404') || message.toLowerCase().includes('not found')) {
          setStatus('VRM file not found. Add Aira-Live-VRM0.vrm to the public/models folder, then reload.');
        } else {
          setStatus('3D view could not load: ' + message + '. The 2D companion is still available.');
        }
        throw error;
      } finally { loadingPromise = null; }
    })();
    return loadingPromise;
  }
  function show2D() {
    stage.classList.remove('dl-showing-3d');
    toggle.textContent = 'Load 3D Aira';
    toggle.setAttribute('aria-pressed', 'false');
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  toggle.addEventListener('click', async () => {
    if (stage.classList.contains('dl-showing-3d')) { show2D(); return; }
    stage.classList.add('dl-showing-3d');
    try { await loadModel(); if (loaded && panel.classList.contains('dl-companion-mode')) { resize(); if (!raf) animate(); } }
    catch (_) { stage.classList.remove('dl-showing-3d'); toggle.setAttribute('aria-pressed', 'false'); toggle.textContent = 'Retry 3D Aira'; }
  });
  controls.querySelector('#dl-3d-reset').addEventListener('click', resetCamera);
  panel.addEventListener('transitionend', () => { if (loaded && stage.classList.contains('dl-showing-3d')) resize(); });
  window.addEventListener('pagehide', () => {
    if (raf) cancelAnimationFrame(raf);
    resizeObserver?.disconnect();
    renderer?.dispose();
  }, { once: true });
})();
