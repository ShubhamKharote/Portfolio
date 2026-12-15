/**
 * Executive 3D Geodesic Kinetic Sculpture for Hero Stage
 * Uses local THREE_KIT bundle so it works on both file:// and HTTP/GitHub Pages.
 */
(function () {
  'use strict';

  const THREE = window.THREE_KIT;
  const targetCanvas = document.getElementById('hero-3d-canvas');
  if (!targetCanvas || !THREE) return;

  const host = targetCanvas.parentElement;
  if (!host) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  const lowPower = document.body.classList.contains('low-power');
  const w = host.clientWidth || 800;
  const h = host.clientHeight || 440;
  renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  targetCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    targetCanvas.style.display = 'none';
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 30);
  camera.position.set(0, 0, 5.2);

  const group = new THREE.Group();
  function updateHeroPlacement(viewW) {
    if (viewW < 640) {
      group.position.set(0.35, 0.04, 0);
      group.scale.setScalar(0.8);
    } else {
      group.position.set(1.15, 0.06, 0);
      group.scale.setScalar(1);
    }
  }
  updateHeroPlacement(w);
  scene.add(group);

  scene.add(new THREE.AmbientLight(0xd1e8e2, 0.7));
  const rimLight = new THREE.DirectionalLight(0xffcb9a, 2.2);
  rimLight.position.set(3, 4, 3);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x116466, 1.5);
  fillLight.position.set(-3, -2, 2);
  scene.add(fillLight);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x112220,
    roughness: 0.28,
    metalness: 0.85,
    flatShading: true,
    transparent: true,
    opacity: 0.75
  });
  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 1), coreMat);
  group.add(coreMesh);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffcb9a,
    wireframe: true,
    transparent: true,
    opacity: 0.34
  });
  const wireMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.13, 1), wireMat);
  group.add(wireMesh);

  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0x116466,
    transparent: true,
    opacity: 0.52
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.012, 12, 72), ringMat1);
  ring1.rotation.x = Math.PI * 0.34;
  group.add(ring1);

  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0xd9b08c,
    transparent: true,
    opacity: 0.4
  });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.009, 12, 72), ringMat2);
  ring2.rotation.y = Math.PI * 0.42;
  group.add(ring2);

  function applyModePalette(mode) {
    if (mode === 'gamer') {
      coreMat.color.setHex(0x071a1c);
      wireMat.color.setHex(0x40e0d0);
      ringMat1.color.setHex(0x00a693);
      ringMat2.color.setHex(0x82cbb2);
      rimLight.color.setHex(0x40e0d0);
      fillLight.color.setHex(0x0a7e8c);
    } else {
      coreMat.color.setHex(0x112220);
      wireMat.color.setHex(0xffcb9a);
      ringMat1.color.setHex(0x116466);
      ringMat2.color.setHex(0xd9b08c);
      rimLight.color.setHex(0xffcb9a);
      fillLight.color.setHex(0x116466);
    }
  }

  const initialMode = (window.getInteractiveMode && window.getInteractiveMode()) || 'artist';
  applyModePalette(initialMode);
  window.addEventListener('sk:modechange', (e) => applyModePalette(e.detail));

  let targetX = 0;
  let targetY = 0;
  window.addEventListener('pointermove', (e) => {
    targetX = ((e.clientX / window.innerWidth) - 0.5) * 0.45;
    targetY = ((e.clientY / window.innerHeight) - 0.5) * 0.35;
  }, { passive: true });

  function refreshHeroScene() {
    const nw = host.clientWidth;
    const nh = host.clientHeight;
    if (!nw || !nh) return;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    updateHeroPlacement(nw);
    renderer.setSize(nw, nh, false);
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', refreshHeroScene);
  window.addEventListener('pageshow', refreshHeroScene);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshHeroScene();
  });

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 });
    io.observe(host);
  }

  let curRotX = 0;
  let curRotY = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    if (!isVisible || document.hidden) return;

    const t = now * 0.001;
    curRotX += (targetY - curRotX) * 0.06;
    curRotY += (targetX - curRotY) * 0.06;

    if (!reducedMotion) {
      coreMesh.rotation.y = t * 0.22 + curRotY;
      coreMesh.rotation.x = t * 0.12 + curRotX;
      wireMesh.rotation.y = -t * 0.16 + curRotY * 1.15;
      wireMesh.rotation.x = t * 0.1 + curRotX * 1.15;
      ring1.rotation.z = t * 0.28;
      ring2.rotation.x = Math.PI * 0.3 + t * 0.18;
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(tick);
})();
