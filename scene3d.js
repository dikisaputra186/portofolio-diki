/* =====================================================================
   DIKI SAPUTRA — 3D GEOSCIENCE & SUBSURFACE EXPLORATION WORLD
   Powered by Three.js (CDN, static HTML/CSS/JS — GitHub Pages ready)
   Features:
   - Glowing cyan-teal wireframe topographic terrain with live seismic waves
   - Tilted 3D wireframe Earth globe with survey orbital rings & beacons
   - Floating subsurface telemetry data particles
   - Click/tap 3D seismic wave impulse across terrain vertices
   - Smooth scroll-driven & mouse-driven 3D camera choreography
   - Mobile-optimized segment count & pixelRatio capped at 2
===================================================================== */

(function () {
  'use strict';

  const canvas = document.getElementById('bg3d');
  if (!canvas) return;

  // Graceful fallback if Three.js CDN fails (e.g., offline) or WebGL unavailable
  if (typeof THREE === 'undefined') {
    document.body.classList.add('no-webgl');
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    document.body.classList.add('no-webgl');
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;

  // Performance cap: max pixel ratio 2
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x060a11, 0);

  /* -----------------------------------------------------------------
     SCENE, CAMERA & DEPTH FOG
  ----------------------------------------------------------------- */
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070c14, 0.019);

  const camera = new THREE.PerspectiveCamera(
    isMobile ? 60 : 52,
    window.innerWidth / window.innerHeight,
    0.1,
    180
  );
  camera.position.set(0, 7.2, 23);

  /* -----------------------------------------------------------------
     1. SUBSURFACE WIREFRAME TOPOGRAPHIC TERRAIN MESH
  ----------------------------------------------------------------- */
  const segX = isMobile ? 42 : 74;
  const segZ = isMobile ? 30 : 52;
  const terrainW = 86;
  const terrainD = 66;

  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const vertexCount = posAttr.count;

  // Store base X/Z and base elevation for smooth seismic animation
  const baseX = new Float32Array(vertexCount);
  const baseZ = new Float32Array(vertexCount);
  const baseH = new Float32Array(vertexCount);
  const colorArr = new Float32Array(vertexCount * 3);

  for (let i = 0; i < vertexCount; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    baseX[i] = x;
    baseZ[i] = z;

    // Multi-layered mountain ridges & geophysical basin sculpting
    const ridge1 = Math.sin(x * 0.14) * Math.cos(z * 0.13) * 2.9;
    const ridge2 = Math.sin(x * 0.28 + 1.2) * Math.sin(z * 0.22 - 0.5) * 1.45;
    const peakLeft = Math.exp(-Math.pow((x + 17) / 12, 2) - Math.pow((z + 8) / 14, 2)) * 5.2;
    const peakRight = Math.exp(-Math.pow((x - 18) / 13, 2) - Math.pow((z + 10) / 15, 2)) * 4.6;
    // Slight central valley so Hero typography & portrait stay razor clean
    const valley = -Math.exp(-Math.pow(x / 10, 2) - Math.pow((z - 4) / 12, 2)) * 1.9;

    const h = ridge1 + ridge2 + peakLeft + peakRight + valley;
    baseH[i] = h;
    posAttr.setY(i, h);
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));

  // Color helper (deep teal valleys -> bright cyan slopes -> subtle lime seismic crests)
  const colLow = new THREE.Color(0x0b3a4a);
  const colMid = new THREE.Color(0x14b8c4);
  const colHigh = new THREE.Color(0x38bdf8);
  const colPeak = new THREE.Color(0xceff52);
  const tmpCol = new THREE.Color();

  function updateTerrainColors(y, i) {
    const norm = Math.max(0, Math.min(1, (y + 3.5) / 10.5));
    if (norm < 0.42) {
      tmpCol.lerpColors(colLow, colMid, norm / 0.42);
    } else if (norm < 0.8) {
      tmpCol.lerpColors(colMid, colHigh, (norm - 0.42) / 0.38);
    } else {
      tmpCol.lerpColors(colHigh, colPeak, (norm - 0.8) / 0.2);
    }
    const idx = i * 3;
    colorArr[idx] = tmpCol.r;
    colorArr[idx + 1] = tmpCol.g;
    colorArr[idx + 2] = tmpCol.b;
  }

  for (let i = 0; i < vertexCount; i++) {
    updateTerrainColors(baseH[i], i);
  }

  const terrainWireMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const terrainSolidMat = new THREE.MeshBasicMaterial({
    color: 0x06131c,
    transparent: true,
    opacity: 0.56,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const terrainGroup = new THREE.Group();
  terrainGroup.position.set(0, -4.6, -6);

  const terrainSolid = new THREE.Mesh(terrainGeo, terrainSolidMat);
  const terrainWire = new THREE.Mesh(terrainGeo, terrainWireMat);
  terrainGroup.add(terrainSolid);
  terrainGroup.add(terrainWire);
  scene.add(terrainGroup);

  /* -----------------------------------------------------------------
     2. 3D WIREFRAME EARTH GLOBE + SURVEY ORBITAL RINGS
  ----------------------------------------------------------------- */
  const earthGroup = new THREE.Group();
  const earthDesktopPos = { x: 14.5, y: 6.2, z: -27 };
  const earthMobilePos = { x: 0, y: 8.8, z: -32 };

  function placeEarth() {
    const mobile = window.innerWidth < 768;
    const p = mobile ? earthMobilePos : earthDesktopPos;
    earthGroup.position.set(p.x, p.y, p.z);
    earthGroup.scale.setScalar(mobile ? 0.78 : 1);
  }
  placeEarth();
  earthGroup.rotation.z = THREE.MathUtils.degToRad(23.4);

  // Dark inner oceanic core
  const coreGeo = new THREE.SphereGeometry(6.45, 24, 18);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x061722,
    transparent: true,
    opacity: 0.72,
  });
  earthGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // Glowing cyan wireframe globe shell
  const globeGeo = new THREE.SphereGeometry(6.6, isMobile ? 18 : 26, isMobile ? 14 : 18);
  const globeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.24,
  });
  const globeWire = new THREE.Mesh(globeGeo, globeMat);
  earthGroup.add(globeWire);

  // Subtle lime latitude accent ring (equator)
  const eqGeo = new THREE.TorusGeometry(6.95, 0.045, 8, 96);
  const eqMat = new THREE.MeshBasicMaterial({
    color: 0xceff52,
    transparent: true,
    opacity: 0.36,
  });
  const eqRing = new THREE.Mesh(eqGeo, eqMat);
  eqRing.rotation.x = Math.PI / 2;
  earthGroup.add(eqRing);

  // Inclined geophysical satellite survey orbit ring
  const orbitPivot = new THREE.Group();
  orbitPivot.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
  const orbitGeo = new THREE.TorusGeometry(9.2, 0.032, 8, 110);
  const orbitMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.26,
  });
  orbitPivot.add(new THREE.Mesh(orbitGeo, orbitMat));

  // Orbiting glowing beacon dot
  const beaconGeo = new THREE.SphereGeometry(0.22, 12, 12);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xceff52 });
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  beacon.position.set(9.2, 0, 0);
  orbitPivot.add(beacon);

  earthGroup.add(orbitPivot);
  scene.add(earthGroup);

  /* -----------------------------------------------------------------
     3. FLOATING TELEMETRY DATA PARTICLES
  ----------------------------------------------------------------- */
  const particleCount = isMobile ? 320 : 680;
  const pGeo = new THREE.BufferGeometry();
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);

  const pCyan = new THREE.Color(0x38bdf8);
  const pLime = new THREE.Color(0xceff52);
  const pWhite = new THREE.Color(0xdcf2ff);

  for (let i = 0; i < particleCount; i++) {
    const idx = i * 3;
    pPositions[idx] = (Math.random() - 0.5) * 90;
    pPositions[idx + 1] = Math.random() * 28 - 4;
    pPositions[idx + 2] = (Math.random() - 0.5) * 76 - 10;

    const pick = i % 9 === 0 ? pLime : i % 4 === 0 ? pWhite : pCyan;
    pColors[idx] = pick.r;
    pColors[idx + 1] = pick.g;
    pColors[idx + 2] = pick.b;
  }

  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

  const pMat = new THREE.PointsMaterial({
    size: isMobile ? 0.2 : 0.17,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particleField = new THREE.Points(pGeo, pMat);
  scene.add(particleField);

  /* -----------------------------------------------------------------
     4. INTERACTION STATE: CURSOR, SCROLL & SEISMIC CLICK IMPULSES
  ----------------------------------------------------------------- */
  let targetMouseX = 0;
  let targetMouseY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let targetScroll = 0;
  let scrollProgress = 0;

  const seismicPulses = [];

  window.addEventListener('pointermove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScroll = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  }, { passive: true });

  // Clicking non-interactive area fires a 3D seismic wave across the terrain
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, input, select, .modal, .lightbox')) return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const nz = (e.clientY / window.innerHeight) * 2 - 1;
    seismicPulses.push({
      x: nx * 24,
      z: nz * 14,
      age: 0,
      strength: 1.55,
    });
    if (seismicPulses.length > 3) seismicPulses.shift();
  });

  // Pause rendering when tab is hidden to save battery/GPU
  let isTabHidden = document.hidden;
  document.addEventListener('visibilitychange', () => {
    isTabHidden = document.hidden;
  });

  // Responsive Resize
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 768 ? 60 : 52;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      placeEarth();
    }, 100);
  }, { passive: true });

  /* -----------------------------------------------------------------
     5. MAIN RENDER LOOP (SMOOTH 60FPS ANIMATION)
  ----------------------------------------------------------------- */
  const clock = new THREE.Clock();

  function renderFrame() {
    requestAnimationFrame(renderFrame);
    if (isTabHidden) return;

    const elapsed = clock.getElapsedTime();
    const dt = Math.min(0.05, 0.016);

    // Smoothly lerp pointer & scroll values
    mouseX += (targetMouseX - mouseX) * 0.055;
    mouseY += (targetMouseY - mouseY) * 0.055;
    scrollProgress += (targetScroll - scrollProgress) * 0.06;

    // 1. Update terrain seismic waves + interactive click impulses
    if (!prefersReducedMotion) {
      for (let p = seismicPulses.length - 1; p >= 0; p--) {
        seismicPulses[p].age += dt * 13;
        seismicPulses[p].strength *= 0.978;
        if (seismicPulses[p].strength < 0.05 || seismicPulses[p].age > 42) {
          seismicPulses.splice(p, 1);
        }
      }

      for (let i = 0; i < vertexCount; i++) {
        const x = baseX[i];
        const z = baseZ[i];
        let y = baseH[i]
          + Math.sin(x * 0.22 + elapsed * 0.95) * 0.52
          + Math.cos(z * 0.24 - elapsed * 0.72) * 0.44;

        // Add expanding radial seismic pulse ring displacement
        for (let p = 0; p < seismicPulses.length; p++) {
          const pulse = seismicPulses[p];
          const d = Math.hypot(x - pulse.x, z - pulse.z);
          const wave = d - pulse.age;
          if (Math.abs(wave) < 4.5) {
            y += Math.cos(wave * 1.1) * Math.exp(-wave * wave * 0.14) * pulse.strength * 1.65;
          }
        }

        posAttr.setY(i, y);
        updateTerrainColors(y, i);
      }

      posAttr.needsUpdate = true;
      terrainGeo.attributes.color.needsUpdate = true;

      // Rotate wireframe Earth & survey orbit
      globeWire.rotation.y = elapsed * 0.095;
      orbitPivot.rotation.z = elapsed * 0.38;

      // Slowly drift particles upward like subsurface telemetry
      particleField.rotation.y = elapsed * 0.022;
      particleField.position.y = Math.sin(elapsed * 0.25) * 0.8;
    }

    // 2. Scroll-driven & mouse-driven 3D camera movement
    const s = scrollProgress;
    const camTargetX = Math.sin(s * Math.PI * 1.35) * 5.8 + mouseX * 3.1;
    const camTargetY = 7.4 - Math.sin(s * Math.PI) * 2.2 + s * 1.8 - mouseY * 1.65;
    const camTargetZ = 23.5 - s * 7.8;

    camera.position.x = camTargetX;
    camera.position.y = camTargetY;
    camera.position.z = camTargetZ;

    // Look ahead toward undulating basin & rising wireframe Earth globe
    const lookX = Math.sin(s * Math.PI) * 2.6 + mouseX * 1.4;
    const lookY = 0.2 + s * 2.1 - mouseY * 0.7;
    const lookZ = -14 - s * 4;
    camera.lookAt(lookX, lookY, lookZ);

    // Subtle reactive shift on wireframe Earth
    earthGroup.rotation.x = Math.sin(elapsed * 0.18) * 0.05 + mouseY * 0.08;

    renderer.render(scene, camera);
  }

  renderFrame();
})();
