/**
 * Interactive 3D Gamer Cave (Teal & Turquoise Palette)
 * Swatches: #40E0D0 | #00A693 | #48D1CC | #0A7E8C | #82CBB2 | #57A1A0 | #5F8A8B | #5A7D7A
 * Includes: Left/Right WRECKERSK neon walls, WRECKERSK crest, Gaming Laptop, Realme 8 Pro, Controller & Headset.
 */
(function () {
  'use strict';

  const THREE = window.THREE_KIT;
  const wrap = document.getElementById('gamer-cave-wrap');
  const canvas = document.getElementById('gamer-cave-3d');

  if (!wrap || !canvas || !THREE) {
    if (wrap) wrap.classList.add('is-fallback');
    return;
  }

  const TURQUOISE = 0x40E0D0;
  const PERSIAN_GREEN = 0x00A693;
  const PALE_TEAL = 0x82CBB2;
  const SEAWEED = 0x0A7E8C;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeCanvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function makeGlowSprite(hexColor, opacity) {
    const tex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(64, 224, 208, 0.95)');
      g.addColorStop(0.4, 'rgba(0, 166, 147, 0.34)');
      g.addColorStop(1, 'rgba(4, 16, 18, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: hexColor,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    return new THREE.Sprite(mat);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    wrap.classList.add('is-fallback');
    return;
  }

  const lowPower = document.body.classList.contains('low-power');
  const width = wrap.clientWidth || 920;
  const height = wrap.clientHeight || 580;

  renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    wrap.classList.add('is-fallback');
  });

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x041012);
  scene.fog = new THREE.FogExp2(0x041012, 0.062);

  function computeResponsiveFov(baseFov, aspect) {
    const refAspect = 1.45;
    if (aspect >= refAspect) return baseFov;
    const baseRad = THREE.MathUtils.degToRad(baseFov);
    const hFov = 2 * Math.atan(Math.tan(baseRad / 2) * refAspect);
    const vFov = 2 * Math.atan(Math.tan(hFov / 2) / Math.max(aspect, 0.55));
    return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vFov), baseFov, 78);
  }

  const initialAspect = width / height;
  const camera = new THREE.PerspectiveCamera(computeResponsiveFov(46, initialAspect), initialAspect, 0.1, 40);
  camera.position.set(0, 1.56, 3.85);

  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.target.set(0, 1.12, -0.45);
  controls.minDistance = 1.1;
  controls.maxDistance = 5.2;
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minAzimuthAngle = -Math.PI * 0.35;
  controls.maxAzimuthAngle = Math.PI * 0.35;

  // Teal & Turquoise Lighting
  scene.add(new THREE.HemisphereLight(0x82cbb2, 0x051416, 0.95));

  const keyLight = new THREE.DirectionalLight(0xe2faf7, 1.85);
  keyLight.position.set(1.9, 3.4, 2.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const leftNeonLight = new THREE.PointLight(TURQUOISE, 4.6, 6.2, 2);
  leftNeonLight.position.set(-1.9, 1.6, -0.3);
  scene.add(leftNeonLight);

  const rightNeonLight = new THREE.PointLight(TURQUOISE, 4.6, 6.2, 2);
  rightNeonLight.position.set(1.9, 1.6, -0.3);
  scene.add(rightNeonLight);

  const deskGlowLight = new THREE.PointLight(PERSIAN_GREEN, 3.4, 4.2, 2);
  deskGlowLight.position.set(0, 0.98, 0.25);
  scene.add(deskGlowLight);

  // Materials
  const darkWallMat = new THREE.MeshStandardMaterial({
    color: 0x07181b,
    roughness: 0.8,
    metalness: 0.2
  });
  const metalTealMat = new THREE.MeshStandardMaterial({
    color: 0x133034,
    roughness: 0.34,
    metalness: 0.78
  });
  const steelTealMat = new THREE.MeshStandardMaterial({
    color: 0x5a7d7a,
    roughness: 0.32,
    metalness: 0.82
  });
  const tealEmissiveMat = new THREE.MeshStandardMaterial({
    color: TURQUOISE,
    emissive: TURQUOISE,
    emissiveIntensity: 1.45,
    roughness: 0.25
  });

  // 1. Floor Grid
  const floorTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#041012';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(72, 209, 204, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= w; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 6);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.52, metalness: 0.28 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // 2. Room Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.3, 0.12), darkWallMat);
  backWall.position.set(0, 1.65, -1.65);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.3, 4.5), darkWallMat);
  leftWall.position.set(-2.22, 1.65, 0.15);
  leftWall.rotation.y = -0.22;
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.3, 4.5), darkWallMat);
  rightWall.position.set(2.22, 1.65, 0.15);
  rightWall.rotation.y = 0.22;
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Acoustic Hex Panels on Back Wall
  const hexGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.03, 6);
  hexGeo.rotateX(Math.PI / 2);
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0x0b2528,
    roughness: 0.62,
    metalness: 0.28
  });
  const hexCoords = [];
  for (let row = 0; row < 4; row++) {
    for (let col = -6; col <= 6; col++) {
      if (Math.abs(col) < 2 && row >= 1) continue;
      const x = col * 0.28 + (row % 2 ? 0.14 : 0);
      const y = 1.05 + row * 0.25;
      hexCoords.push([x, y]);
    }
  }
  const hexInstances = new THREE.InstancedMesh(hexGeo, hexMat, hexCoords.length);
  const dummy = new THREE.Object3D();
  hexCoords.forEach(([x, y], idx) => {
    dummy.position.set(x, y, -1.57);
    dummy.updateMatrix();
    hexInstances.setMatrixAt(idx, dummy.matrix);
  });
  scene.add(hexInstances);

  // 3. Left & Right Wall Neon Signs (Both "WRECKERSK" with zero gap!)
  function createNeonWallSign(label) {
    const tex = makeCanvasTex(512, 160, (ctx, w, h) => {
      ctx.fillStyle = '#051518';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#40E0D0';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.font = 'bold 54px "Audiowide", "Oxanium", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#40E0D0';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#e2faf7';
      ctx.fillText(label, w / 2, h / 2);
    });
    const signGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.46, 0.05), metalTealMat);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 0.4),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.z = 0.028;
    const halo = makeGlowSprite(TURQUOISE, 0.48);
    halo.scale.set(2.1, 0.9, 1);
    halo.position.z = 0.05;
    signGroup.add(frame, face, halo);
    return signGroup;
  }

  const leftSign = createNeonWallSign('WRECKERSK');
  leftSign.position.set(-1.86, 1.68, -1.05);
  leftSign.rotation.y = Math.PI / 2 - 0.24;
  leftSign.scale.setScalar(0.86);
  scene.add(leftSign);

  const rightSign = createNeonWallSign('WRECKERSK');
  rightSign.position.set(1.86, 1.68, -1.05);
  rightSign.rotation.y = -Math.PI / 2 + 0.24;
  rightSign.scale.setScalar(0.86);
  scene.add(rightSign);

  // 4. Center Backlit WRECKERSK Crest Emblem
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0, 1.82, -1.46);

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.016, 12, 48),
    tealEmissiveMat
  );
  const emblemGlow = makeGlowSprite(TURQUOISE, 0.56);
  emblemGlow.scale.set(1.55, 1.55, 1);
  emblemGroup.add(haloRing, emblemGlow);

  const logoSrc = window.WRECKERSK_LOGO_URI || (location.protocol !== 'file:' ? 'assets/img/wreckersk-logo.png' : null);
  if (logoSrc) {
    const img = new Image();
    img.onload = () => {
      const logoTex = new THREE.Texture(img);
      logoTex.colorSpace = THREE.SRGBColorSpace;
      logoTex.needsUpdate = true;
      const crest = new THREE.Mesh(
        new THREE.PlaneGeometry(0.8, 0.8),
        new THREE.MeshBasicMaterial({ map: logoTex, transparent: true })
      );
      crest.position.z = 0.03;
      emblemGroup.add(crest);
    };
    img.src = logoSrc;
  }
  scene.add(emblemGroup);

  // 5. Gaming Desk
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.05, 0.94),
    new THREE.MeshStandardMaterial({ color: 0x0a2124, roughness: 0.36, metalness: 0.48 })
  );
  deskTop.position.set(0, 0.75, -0.42);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  const deskLed = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.018, 0.018), tealEmissiveMat);
  deskLed.position.set(0, 0.75, 0.055);
  deskGroup.add(deskLed);

  [
    [-1.04, 0.37, -0.8],
    [1.04, 0.37, -0.8],
    [-1.04, 0.37, -0.05],
    [1.04, 0.37, -0.05]
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.74, 0.065), metalTealMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.008, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x061416, roughness: 0.88 })
  );
  deskMat.position.set(0, 0.779, -0.34);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);
  scene.add(deskGroup);

  // 6. 3D Gaming Laptop (center-left)
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 0.786, -0.48);

  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.022, 0.38), metalTealMat);
  laptopBase.castShadow = true;
  laptopGroup.add(laptopBase);

  const keyDeck = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), tealEmissiveMat);
  keyDeck.rotation.x = -Math.PI / 2;
  keyDeck.position.set(0, 0.012, -0.03);
  laptopGroup.add(keyDeck);

  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 320;
  const sCtx = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  function updateLaptopScreen(t) {
    sCtx.fillStyle = '#041214';
    sCtx.fillRect(0, 0, 512, 320);

    sCtx.strokeStyle = 'rgba(64, 224, 208, 0.2)';
    sCtx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      sCtx.beginPath();
      sCtx.moveTo(x, 0);
      sCtx.lineTo(x, 320);
      sCtx.stroke();
    }

    sCtx.fillStyle = '#40E0D0';
    sCtx.font = 'bold 20px monospace';
    sCtx.fillText('WRECKERSK // LIVE RIG', 24, 38);
    sCtx.fillStyle = '#82CBB2';
    sCtx.font = '14px monospace';
    sCtx.fillText('144 FPS  |  PING 18ms  |  TEAL HUD', 24, 64);

    for (let i = 0; i < 18; i++) {
      const hBar = 28 + Math.sin(t * 4.5 + i * 0.55) * 24 + Math.cos(t * 2.2 + i) * 14;
      sCtx.fillStyle = i % 2 === 0 ? '#40E0D0' : '#00A693';
      sCtx.fillRect(26 + i * 26, 260 - hBar, 16, hBar);
    }

    sCtx.strokeStyle = '#48D1CC';
    sCtx.strokeRect(24, 92, 464, 52);
    sCtx.fillStyle = '#e2faf7';
    sCtx.font = 'bold 16px monospace';
    sCtx.fillText('VALORANT  •  COD  •  GTA V  •  ASPHALT', 54, 123);

    screenTex.needsUpdate = true;
  }
  updateLaptopScreen(0);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.011, -0.185);
  lidPivot.rotation.x = -0.22;

  const lidChassis = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.016), metalTealMat);
  lidChassis.position.set(0, 0.18, 0);
  lidChassis.castShadow = true;
  lidPivot.add(lidChassis);

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.53, 0.32),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, 0.18, 0.009);
  lidPivot.add(screenMesh);

  laptopGroup.add(lidPivot);
  scene.add(laptopGroup);

  // 7. 3D Realme 8 Pro Mobile Device on Glowing Dock (right-rear on desk)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0.42, 0.785, -0.45);
  phoneGroup.rotation.y = -0.35;

  // Charging Dock Base
  const dockBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.11), metalTealMat);
  dockBase.position.y = 0.008;
  dockBase.castShadow = true;
  phoneGroup.add(dockBase);

  const dockLed = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.005, 0.114), tealEmissiveMat);
  dockLed.position.y = 0.014;
  phoneGroup.add(dockLed);

  // Phone Tilted Body (Realme 8 Pro)
  const phoneTilt = new THREE.Group();
  phoneTilt.position.set(0, 0.112, 0);
  phoneTilt.rotation.x = -0.22;

  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.188, 0.011),
    steelTealMat
  );
  phoneBody.castShadow = true;
  phoneTilt.add(phoneBody);

  // Rear 2x2 Quad-Camera Module + "DARE TO LEAP" accent
  const camBump = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.038, 0.004),
    new THREE.MeshStandardMaterial({ color: 0x051012, roughness: 0.25, metalness: 0.8 })
  );
  camBump.position.set(-0.02, 0.06, -0.007);
  phoneTilt.add(camBump);

  [
    [-0.026, 0.067],
    [-0.014, 0.067],
    [-0.026, 0.053],
    [-0.014, 0.053]
  ].forEach(([cx, cy]) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 12), tealEmissiveMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(cx, cy, -0.009);
    phoneTilt.add(lens);
  });

  // Animated Realme 8 Pro Super AMOLED Screen
  const phoneCanvas = document.createElement('canvas');
  phoneCanvas.width = 256;
  phoneCanvas.height = 512;
  const pCtx = phoneCanvas.getContext('2d');
  const phoneTex = new THREE.CanvasTexture(phoneCanvas);
  phoneTex.colorSpace = THREE.SRGBColorSpace;

  function updatePhoneScreen(t) {
    pCtx.fillStyle = '#041215';
    pCtx.fillRect(0, 0, 256, 512);

    // Top notch/camera dot + status
    pCtx.fillStyle = '#40E0D0';
    pCtx.beginPath();
    pCtx.arc(36, 26, 7, 0, Math.PI * 2);
    pCtx.fill();

    pCtx.fillStyle = '#82CBB2';
    pCtx.font = 'bold 16px monospace';
    pCtx.fillText('REALME 8 PRO', 62, 32);

    // Game Space Card
    pCtx.strokeStyle = '#40E0D0';
    pCtx.lineWidth = 3;
    pCtx.strokeRect(20, 62, 216, 130);

    pCtx.fillStyle = '#40E0D0';
    pCtx.font = 'bold 22px monospace';
    pCtx.fillText('GAME SPACE', 48, 104);
    pCtx.fillStyle = '#e2faf7';
    pCtx.font = '15px monospace';
    pCtx.fillText('PRO GAMER MODE ON', 36, 136);
    pCtx.fillStyle = '#00A693';
    pCtx.fillRect(36, 156, 184, 16);

    // Mobile Games List
    const mobileGames = ['BGMI', 'FREE FIRE', 'SUBWAY SURFERS', 'CHESS'];
    mobileGames.forEach((gName, idx) => {
      const y = 225 + idx * 62;
      const pulse = 0.25 + 0.15 * Math.sin(t * 3 + idx);
      pCtx.fillStyle = `rgba(64, 224, 208, ${pulse.toFixed(2)})`;
      pCtx.fillRect(22, y, 212, 46);
      pCtx.strokeStyle = '#48D1CC';
      pCtx.lineWidth = 1.5;
      pCtx.strokeRect(22, y, 212, 46);
      pCtx.fillStyle = '#e2faf7';
      pCtx.font = 'bold 16px monospace';
      pCtx.fillText('> ' + gName, 36, y + 29);
    });

    phoneTex.needsUpdate = true;
  }
  updatePhoneScreen(0);

  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.08, 0.174),
    new THREE.MeshBasicMaterial({ map: phoneTex })
  );
  phoneScreen.position.z = 0.0062;
  phoneTilt.add(phoneScreen);

  phoneGroup.add(phoneTilt);
  scene.add(phoneGroup);

  // 8. 3D Wireless Gaming Controller (right-front on desk)
  const controllerGroup = new THREE.Group();
  controllerGroup.position.set(0.68, 0.808, -0.18);
  controllerGroup.rotation.y = -0.52;

  const ctrlBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.14), metalTealMat);
  ctrlBody.castShadow = true;
  controllerGroup.add(ctrlBody);

  [-0.1, 0.1].forEach((gx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.13, 14), metalTealMat);
    grip.rotation.x = Math.PI / 2.6;
    grip.rotation.z = gx < 0 ? 0.28 : -0.28;
    grip.position.set(gx, -0.012, 0.06);
    grip.castShadow = true;
    controllerGroup.add(grip);
  });

  [-0.045, 0.045].forEach((sx) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.022, 16), tealEmissiveMat);
    stick.position.set(sx, 0.028, 0.02);
    controllerGroup.add(stick);
  });

  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.01), tealEmissiveMat);
  lightBar.position.set(0, 0.022, -0.065);
  controllerGroup.add(lightBar);

  [
    [0.085, -0.02],
    [0.105, 0.0],
    [0.085, 0.02],
    [0.065, 0.0]
  ].forEach(([bx, bz]) => {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 12), tealEmissiveMat);
    btn.position.set(bx, 0.023, bz);
    controllerGroup.add(btn);
  });
  scene.add(controllerGroup);

  // 9. 3D Surround Headset on Stand (left on desk)
  const headsetGroup = new THREE.Group();
  headsetGroup.position.set(-0.7, 0.785, -0.34);
  headsetGroup.rotation.y = 0.42;

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.015, 24), metalTealMat);
  standBase.position.y = 0.0075;
  standBase.castShadow = true;
  headsetGroup.add(standBase);

  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 16), metalTealMat);
  standPole.position.y = 0.17;
  headsetGroup.add(standPole);

  const band = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.014, 12, 32, Math.PI),
    metalTealMat
  );
  band.position.y = 0.24;
  headsetGroup.add(band);

  [-0.11, 0.11].forEach((ex) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.038, 24), metalTealMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(ex, 0.21, 0);
    cup.castShadow = true;
    headsetGroup.add(cup);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 10, 24), tealEmissiveMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(ex + (ex < 0 ? -0.02 : 0.02), 0.21, 0);
    headsetGroup.add(ring);
  });
  scene.add(headsetGroup);

  // 10. Ambient Turquoise Dust Particles
  const moteCount = lowPower ? 35 : 80;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 4.5;
    motePositions[i * 3 + 1] = 0.3 + Math.random() * 2.4;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: PALE_TEAL, size: 0.026, transparent: true, opacity: 0.72 })
  );
  scene.add(motes);

  // Camera Vantages + Curved Eased Flight
  const VANTAGES = {
    room: { pos: new THREE.Vector3(0, 1.56, 3.85), target: new THREE.Vector3(0, 1.12, -0.45) },
    desk: { pos: new THREE.Vector3(0.14, 1.32, 1.12), target: new THREE.Vector3(-0.08, 0.94, -0.46) },
    phone: { pos: new THREE.Vector3(0.56, 1.06, 0.16), target: new THREE.Vector3(0.42, 0.9, -0.45) },
    controller: { pos: new THREE.Vector3(1.06, 1.18, 0.62), target: new THREE.Vector3(0.68, 0.82, -0.18) },
    headset: { pos: new THREE.Vector3(-1.06, 1.24, 0.56), target: new THREE.Vector3(-0.7, 0.98, -0.34) }
  };

  let flight = null;
  function flyTo(key) {
    const v = VANTAGES[key];
    if (!v) return;
    if (reducedMotion) {
      camera.position.copy(v.pos);
      controls.target.copy(v.target);
      controls.update();
      return;
    }
    flight = {
      startPos: camera.position.clone(),
      endPos: v.pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: v.target.clone(),
      t: 0
    };
  }

  document.querySelectorAll('[data-cave-vantage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cave-vantage]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      flyTo(btn.getAttribute('data-cave-vantage'));
    });
  });

  function onResize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = computeResponsiveFov(46, aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('pageshow', onResize);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) onResize();
  });

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.05 });
    io.observe(wrap);
  }

  let lastTime = 0;
  let screenTimer = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible || document.hidden) return;

    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    const elapsed = now * 0.001;

    if (flight) {
      flight.t = Math.min(1, flight.t + dt * 1.45);
      const ease = flight.t < 0.5
        ? 4 * flight.t * flight.t * flight.t
        : 1 - Math.pow(-2 * flight.t + 2, 3) / 2;
      camera.position.lerpVectors(flight.startPos, flight.endPos, ease);
      camera.position.y += Math.sin(flight.t * Math.PI) * 0.12;
      controls.target.lerpVectors(flight.startTarget, flight.endTarget, ease);
      if (flight.t >= 1) flight = null;
    }

    if (!reducedMotion) {
      emblemGroup.position.y = 1.82 + Math.sin(elapsed * 1.6) * 0.03;
      haloRing.rotation.z = elapsed * 0.35;
      motes.rotation.y = elapsed * 0.03;

      screenTimer += dt;
      if (screenTimer > 0.08) {
        screenTimer = 0;
        updateLaptopScreen(elapsed);
        updatePhoneScreen(elapsed);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
