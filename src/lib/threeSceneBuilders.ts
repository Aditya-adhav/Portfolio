import * as THREE from 'three';

export interface StationRig {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  pulseLight: THREE.PointLight;
  anchorWorld: THREE.Vector3;
  baseY: number;
  animate: (time: number, delta: number, highlighted: boolean) => void;
}

export function createGlowTexture(innerColor = 'rgba(34, 211, 238, 1)', midColor = 'rgba(99, 102, 241, 0.35)') {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.4, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRuneCircleTexture(primary = '#22d3ee', secondary = '#818cf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = 256;
  const cy = 256;
  ctx.clearRect(0, 0, 512, 512);

  // Outer glowing circle
  ctx.strokeStyle = primary;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.stroke();

  // Dashed outer tech ticks
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 48; i++) {
    ctx.rotate((Math.PI * 2) / 48);
    ctx.fillStyle = i % 4 === 0 ? primary : secondary;
    ctx.globalAlpha = i % 4 === 0 ? 0.9 : 0.45;
    ctx.fillRect(-1.5, -228, 3, i % 4 === 0 ? 14 : 7);
  }
  ctx.restore();

  // Segmented inner arcs
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const start = (i * Math.PI) / 3 + 0.1;
    const end = ((i + 1) * Math.PI) / 3 - 0.1;
    ctx.beginPath();
    ctx.arc(cx, cy, 186, start, end);
    ctx.stroke();
  }

  // Hexagonal sacred geometry
  ctx.strokeStyle = primary;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = cx + Math.cos(angle) * 164;
    const py = cy + Math.sin(angle) * 164;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Inner radial glow
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 175);
  grad.addColorStop(0, 'rgba(34, 211, 238, 0.35)');
  grad.addColorStop(0.55, 'rgba(99, 102, 241, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 175, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTerminalScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#04121b';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle grid
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
  ctx.fillRect(16, 16, 480, 30);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ADITYA ADHAV // LORE & CORE BIO', 28, 36);

  // Terminal lines
  const lines = [
    { color: '#22d3ee', text: '$ whoami -> Cloud / Software Engineer' },
    { color: '#6ee7b7', text: '  [LOC] Pune, Maharashtra, India' },
    { color: '#6ee7b7', text: '  [ROLE] Cloud, DevOps & Full-Stack' },
    { color: '#a5b4fc', text: '$ stack --core' },
    { color: '#34d399', text: '  Python • FastAPI • Docker • Azure' },
    { color: '#fbbf24', text: '  Terraform • PostgreSQL • AI/LLMs' },
  ];
  ctx.font = '14px monospace';
  lines.forEach((line, idx) => {
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, 24, 80 + idx * 28);
  });

  // Mini bar telemetry at bottom
  const bars = [0.65, 0.85, 0.55, 0.92, 0.78, 0.96, 0.88, 0.72, 0.94, 0.82];
  bars.forEach((h, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#22d3ee' : '#10b981';
    ctx.fillRect(28 + i * 44, 292 - h * 36, 26, h * 36);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, 1024, 1024);

  // Perspective grid lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.11)';
  ctx.lineWidth = 1.5;
  const step = 32;
  for (let i = 0; i <= 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Concentric tech rings
  const cx = 512;
  const cy = 512;
  [120, 220, 340, 460].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(34, 211, 238, 0.24)' : 'rgba(99, 102, 241, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Radial vignette fade
  const grad = ctx.createRadialGradient(cx, cy, 120, cx, cy, 512);
  grad.addColorStop(0, 'rgba(5, 8, 20, 0)');
  grad.addColorStop(0.75, 'rgba(5, 8, 20, 0.45)');
  grad.addColorStop(1, 'rgba(5, 8, 20, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPedestal(accentHex: number, radius = 1.05, runeTexture?: THREE.Texture) {
  const padGroup = new THREE.Group();

  // Dark chamfered metallic base
  const baseGeo = new THREE.CylinderGeometry(radius * 0.94, radius * 1.08, 0.14, 36);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0c1326,
    metalness: 0.78,
    roughness: 0.28,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.07;
  padGroup.add(base);

  // Glowing rim ring
  const ringGeo = new THREE.TorusGeometry(radius * 0.96, 0.022, 14, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.85,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.145;
  padGroup.add(ringMesh);

  // Holographic rune disc
  if (runeTexture) {
    const runeGeo = new THREE.PlaneGeometry(radius * 2.15, radius * 2.15);
    const runeMat = new THREE.MeshBasicMaterial({
      map: runeTexture,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const runeDisc = new THREE.Mesh(runeGeo, runeMat);
    runeDisc.rotation.x = -Math.PI / 2;
    runeDisc.position.y = 0.15;
    runeDisc.name = 'runeDisc';
    padGroup.add(runeDisc);
  }

  return { padGroup, ringMesh };
}

export function buildCenterPedestal(runeTex: THREE.Texture) {
  const group = new THREE.Group();
  const { padGroup, ringMesh } = buildPedestal(0x22d3ee, 1.38, runeTex);
  group.add(padGroup);

  // Secondary indigo outer ring
  const outerGeo = new THREE.TorusGeometry(1.56, 0.015, 12, 72);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.55,
  });
  const outerRing = new THREE.Mesh(outerGeo, outerMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.08;
  group.add(outerRing);

  // Subtle upward holographic cylinder aura with smooth vertical alpha fade
  const auraCanvas = document.createElement('canvas');
  auraCanvas.width = 16;
  auraCanvas.height = 128;
  const aCtx = auraCanvas.getContext('2d');
  if (aCtx) {
    const grad = aCtx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    grad.addColorStop(0.65, 'rgba(34, 211, 238, 0.08)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.22)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, 16, 128);
  }
  const auraTex = new THREE.CanvasTexture(auraCanvas);
  const auraGeo = new THREE.CylinderGeometry(1.16, 1.24, 1.35, 36, 1, true);
  const auraMat = new THREE.MeshBasicMaterial({
    map: auraTex,
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.position.y = 0.78;
  group.add(aura);

  // Invisible hit cylinder for easy character clicking
  const hitGeo = new THREE.CylinderGeometry(1.25, 1.25, 2.5, 16);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 1.2;
  hitMesh.userData.stationId = 'self';
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    ringMesh,
    outerRing,
    runeDisc: padGroup.getObjectByName('runeDisc') as THREE.Mesh,
  };
}

export function buildCommandTerminalStation(
  position: THREE.Vector3,
  runeTex: THREE.Texture
): StationRig {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = 0.48;

  const { padGroup, ringMesh } = buildPedestal(0x10b981, 1.0, runeTex);
  group.add(padGroup);

  const consoleGroup = new THREE.Group();
  consoleGroup.position.y = 0.14;
  group.add(consoleGroup);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x162138,
    metalness: 0.72,
    roughness: 0.32,
  });

  // Desk pedestal + upper console housing
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.62), chassisMat);
  leg.position.y = 0.34;
  consoleGroup.add(leg);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 0.82), chassisMat);
  desk.position.set(0, 0.7, 0.08);
  consoleGroup.add(desk);

  // Glowing keyboard strip
  const keys = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.03, 0.28),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 })
  );
  keys.position.set(0, 0.77, 0.26);
  consoleGroup.add(keys);

  // CRT / Monitor hood
  const monitorHousing = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.72, 0.45), chassisMat);
  monitorHousing.position.set(0, 1.08, -0.1);
  monitorHousing.rotation.x = -0.08;
  consoleGroup.add(monitorHousing);

  // Glowing terminal screen
  const screenTex = createTerminalScreenTexture();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.56),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.set(0, 1.08, 0.132);
  screen.rotation.x = -0.08;
  consoleGroup.add(screen);

  // Floating holographic data bars beside monitor
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 1.72, 0);
  consoleGroup.add(holoGroup);
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.22 + (i % 2) * 0.12, 0.08),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x10b981 : 0x22d3ee,
        transparent: true,
        opacity: 0.78,
      })
    );
    bar.position.set((i - 1.5) * 0.16, 0, 0);
    holoGroup.add(bar);
  }

  const pulseLight = new THREE.PointLight(0x10b981, 1.4, 5.5);
  pulseLight.position.set(0, 1.4, 0.6);
  group.add(pulseLight);

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.2, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 1.1;
  hitMesh.userData.stationId = 'lore';
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    ringMesh,
    pulseLight,
    anchorWorld: new THREE.Vector3(position.x, 2.15, position.z),
    baseY: 0,
    animate: (time, delta, highlighted) => {
      const rune = padGroup.getObjectByName('runeDisc');
      if (rune) rune.rotation.z += delta * (highlighted ? 0.9 : 0.35);
      holoGroup.position.y = 1.66 + Math.sin(time * 2.2) * 0.06;
      holoGroup.children.forEach((b, idx) => {
        b.scale.y = 0.7 + Math.sin(time * 3.5 + idx * 0.9) * 0.35;
      });
      pulseLight.intensity = highlighted ? 2.6 : 1.3 + Math.sin(time * 2) * 0.2;
      (ringMesh.material as THREE.MeshBasicMaterial).opacity = highlighted ? 1 : 0.72;
    },
  };
}

export function buildCloudForgeStation(
  position: THREE.Vector3,
  runeTex: THREE.Texture
): StationRig {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = 0.25;

  const { padGroup, ringMesh } = buildPedestal(0x38bdf8, 1.02, runeTex);
  group.add(padGroup);

  const rackGroup = new THREE.Group();
  rackGroup.position.y = 0.14;
  group.add(rackGroup);

  // Metallic frame pillars
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f1a33,
    metalness: 0.85,
    roughness: 0.22,
  });
  const towerHeight = 2.15;
  const cornerOffsets = [
    [-0.44, -0.34],
    [0.44, -0.34],
    [-0.44, 0.34],
    [0.44, 0.34],
  ];
  cornerOffsets.forEach(([cx, cz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, towerHeight, 0.06), frameMat);
    pillar.position.set(cx, towerHeight / 2, cz);
    rackGroup.add(pillar);
  });

  // Top & bottom cap plates
  const capGeo = new THREE.BoxGeometry(0.98, 0.08, 0.78);
  const topCap = new THREE.Mesh(capGeo, frameMat);
  topCap.position.y = towerHeight;
  rackGroup.add(topCap);

  // Translucent glass enclosure
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, towerHeight - 0.1, 0.68),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.45,
    })
  );
  glass.position.y = towerHeight / 2;
  rackGroup.add(glass);

  // Glowing cyan/indigo server blades
  const blades: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const bladeColor = i % 2 === 0 ? 0x22d3ee : 0x818cf8;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.12, 0.52),
      new THREE.MeshStandardMaterial({
        color: 0x0b1528,
        emissive: bladeColor,
        emissiveIntensity: 0.85,
        metalness: 0.6,
        roughness: 0.3,
      })
    );
    blade.position.y = 0.28 + i * 0.31;
    rackGroup.add(blade);
    blades.push(blade);
  }

  // Orbiting cloud halo above tower
  const cloudRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.018, 12, 56),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  cloudRing.rotation.x = Math.PI / 2.4;
  cloudRing.position.y = 2.42;
  rackGroup.add(cloudRing);

  const pulseLight = new THREE.PointLight(0x38bdf8, 1.6, 6);
  pulseLight.position.set(0, 1.5, 0.6);
  group.add(pulseLight);

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 2.7, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 1.35;
  hitMesh.userData.stationId = 'guild';
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    ringMesh,
    pulseLight,
    anchorWorld: new THREE.Vector3(position.x, 2.98, position.z),
    baseY: 0,
    animate: (time, delta, highlighted) => {
      const rune = padGroup.getObjectByName('runeDisc');
      if (rune) rune.rotation.z -= delta * (highlighted ? 0.9 : 0.35);
      cloudRing.rotation.z += delta * (highlighted ? 1.8 : 0.8);
      blades.forEach((b, idx) => {
        const mat = b.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity =
          (highlighted ? 1.35 : 0.75) + Math.sin(time * 3 + idx * 0.8) * 0.35;
      });
      pulseLight.intensity = highlighted ? 2.8 : 1.5 + Math.sin(time * 2.2) * 0.25;
      (ringMesh.material as THREE.MeshBasicMaterial).opacity = highlighted ? 1 : 0.75;
    },
  };
}

export function buildAiCoreStation(
  position: THREE.Vector3,
  runeTex: THREE.Texture
): StationRig {
  const group = new THREE.Group();
  group.position.copy(position);

  const { padGroup, ringMesh } = buildPedestal(0xa855f7, 1.05, runeTex);
  group.add(padGroup);

  const orbGroup = new THREE.Group();
  orbGroup.position.y = 1.35;
  group.add(orbGroup);

  // Inner plasma core
  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42, 2),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x8b5cf6,
      emissiveIntensity: 1.8,
      roughness: 0.1,
      metalness: 0.2,
    })
  );
  orbGroup.add(innerCore);

  // Outer faceted wireframe neural shell
  const outerWireGeo = new THREE.IcosahedronGeometry(0.68, 1);
  const outerWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(outerWireGeo),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 })
  );
  orbGroup.add(outerWire);

  // Dual orbital rings
  const orbRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.018, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.82 })
  );
  orbRing1.rotation.x = Math.PI / 3;
  orbGroup.add(orbRing1);

  const orbRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.015, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.7 })
  );
  orbRing2.rotation.x = -Math.PI / 4;
  orbRing2.rotation.y = Math.PI / 5;
  orbGroup.add(orbRing2);

  // Orbiting neural nodes
  const nodesGroup = new THREE.Group();
  orbGroup.add(nodesGroup);
  const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI * 2) / 6;
    const node = new THREE.Mesh(
      nodeGeo,
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0xc084fc })
    );
    node.position.set(
      Math.cos(angle) * 0.92,
      Math.sin(angle * 2) * 0.28,
      Math.sin(angle) * 0.92
    );
    nodesGroup.add(node);
  }

  const pulseLight = new THREE.PointLight(0xa855f7, 2.0, 6.5);
  pulseLight.position.set(0, 1.4, 0.4);
  group.add(pulseLight);

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.6, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 1.3;
  hitMesh.userData.stationId = 'quests';
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    ringMesh,
    pulseLight,
    anchorWorld: new THREE.Vector3(position.x, 2.88, position.z),
    baseY: 0,
    animate: (time, delta, highlighted) => {
      const speed = highlighted ? 2.1 : 1.0;
      const rune = padGroup.getObjectByName('runeDisc');
      if (rune) rune.rotation.z += delta * 0.5 * speed;

      orbGroup.position.y = 1.36 + Math.sin(time * 2.1) * 0.08;
      const pulse = (highlighted ? 1.14 : 1.0) + Math.sin(time * 3.8) * 0.06;
      innerCore.scale.setScalar(pulse);
      innerCore.rotation.y += delta * 0.7 * speed;
      outerWire.rotation.y -= delta * 0.45 * speed;
      outerWire.rotation.x += delta * 0.25 * speed;
      orbRing1.rotation.z += delta * 0.85 * speed;
      orbRing2.rotation.z -= delta * 0.65 * speed;
      nodesGroup.rotation.y += delta * 0.75 * speed;

      pulseLight.intensity = highlighted ? 3.4 : 1.9 + Math.sin(time * 3) * 0.35;
      (ringMesh.material as THREE.MeshBasicMaterial).opacity = highlighted ? 1 : 0.8;
    },
  };
}

export function buildTrainingAcademyStation(
  position: THREE.Vector3,
  runeTex: THREE.Texture
): StationRig {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = -0.48;

  const { padGroup, ringMesh } = buildPedestal(0xf59e0b, 1.08, runeTex);
  group.add(padGroup);

  const academyGroup = new THREE.Group();
  academyGroup.position.y = 0.14;
  group.add(academyGroup);

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x111a2e,
    metalness: 0.8,
    roughness: 0.28,
  });

  // Tapered holotable podium
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.78, 0.62, 8),
    plinthMat
  );
  plinth.position.y = 0.31;
  academyGroup.add(plinth);

  const topTray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.68, 0.08, 8),
    plinthMat
  );
  topTray.position.y = 0.66;
  academyGroup.add(topTray);

  // Glowing golden-cyan emitter surface
  const emitterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 32),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    })
  );
  emitterDisc.rotation.x = -Math.PI / 2;
  emitterDisc.position.y = 0.705;
  academyGroup.add(emitterDisc);

  // Floating Knowledge Crystal (Octahedron + Wireframe cage)
  const crystalGroup = new THREE.Group();
  crystalGroup.position.y = 1.36;
  academyGroup.add(crystalGroup);

  const coreCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      metalness: 0.3,
      roughness: 0.18,
      transparent: true,
      opacity: 0.9,
    })
  );
  crystalGroup.add(coreCrystal);

  const crystalCage = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.52, 0)),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 })
  );
  crystalGroup.add(crystalCage);

  // 2 Levitating Holographic Knowledge Slabs / Tomes orbiting the crystal
  const tomeGroup = new THREE.Group();
  tomeGroup.position.y = 1.32;
  academyGroup.add(tomeGroup);

  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.85,
  });
  const slabBorderMat = new THREE.LineBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.88,
  });

  [-0.74, 0.74].forEach((tx, idx) => {
    const slabGeo = new THREE.BoxGeometry(0.32, 0.44, 0.035);
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.set(tx, idx === 0 ? 0.08 : -0.06, 0);
    slab.rotation.y = idx === 0 ? 0.45 : -0.45;
    slab.rotation.z = idx === 0 ? -0.14 : 0.14;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), slabBorderMat);
    slab.add(edges);
    tomeGroup.add(slab);
  });

  // Orbital Mastery Ring
  const masteryRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.018, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.78 })
  );
  masteryRing.rotation.x = Math.PI / 2.6;
  masteryRing.position.y = 1.32;
  academyGroup.add(masteryRing);

  const pulseLight = new THREE.PointLight(0xf59e0b, 1.75, 6);
  pulseLight.position.set(0, 1.5, 0.5);
  group.add(pulseLight);

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.08, 2.35, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 1.15;
  hitMesh.userData.stationId = 'training';
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    ringMesh,
    pulseLight,
    anchorWorld: new THREE.Vector3(position.x, 2.18, position.z),
    baseY: 0,
    animate: (time, delta, highlighted) => {
      const speed = highlighted ? 2.0 : 1.0;
      const rune = padGroup.getObjectByName('runeDisc');
      if (rune) rune.rotation.z -= delta * 0.45 * speed;

      crystalGroup.position.y = 1.38 + Math.sin(time * 2.1) * 0.07;
      coreCrystal.rotation.y += delta * 0.75 * speed;
      crystalCage.rotation.y -= delta * 0.5 * speed;

      tomeGroup.rotation.y += delta * 0.42 * speed;
      tomeGroup.position.y = 1.32 + Math.cos(time * 1.8) * 0.05;
      masteryRing.rotation.z += delta * 0.65 * speed;

      pulseLight.intensity = highlighted ? 3.2 : 1.65 + Math.sin(time * 2.4) * 0.3;
      (ringMesh.material as THREE.MeshBasicMaterial).opacity = highlighted ? 1 : 0.8;
    },
  };
}

export function buildCircuitTrace(
  points: THREE.Vector3[],
  colorHex: number
): { line: THREE.Mesh; pulseDot: THREE.Mesh; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.15);
  const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.014, 6, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.45,
  });
  const line = new THREE.Mesh(tubeGeo, tubeMat);

  const pulseDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );

  return { line, pulseDot, curve };
}

export function tagStationTree(root: THREE.Object3D, stationId: string) {
  root.traverse((obj) => {
    obj.userData.stationId = stationId;
  });
}

function cragGeometry<T extends THREE.BufferGeometry>(
  geo: T,
  radialAmp: number,
  verticalAmp: number,
  seed = 1
): T {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const n1 = Math.sin(angle * 3.0 + y * 1.9 + seed * 1.7);
    const n2 = Math.cos(angle * 5.0 - y * 2.4 + seed * 3.1);
    const disp = 1 + (n1 * 0.6 + n2 * 0.4) * radialAmp;
    pos.setX(i, x * disp);
    pos.setZ(i, z * disp);
    if (Math.abs(y) > 0.05) {
      pos.setY(i, y + (n2 * 0.5 + n1 * 0.5) * verticalAmp);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export interface FloatingIslandRig {
  group: THREE.Group;
  animate: (time: number, delta: number) => void;
  dispose: () => void;
}

export function buildFloatingIsland(
  floorTex: THREE.Texture,
  glowTex: THREE.Texture
): FloatingIslandRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    disposables.push(m);
    return m;
  };

  // Sculpted dark obsidian/basalt materials
  const deckMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b1228,
      roughness: 0.35,
      metalness: 0.72,
    })
  );
  const cliffUpperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16213e,
      roughness: 0.85,
      metalness: 0.22,
      flatShading: true,
    })
  );
  const cliffLowerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d152a,
      roughness: 0.9,
      metalness: 0.18,
      flatShading: true,
    })
  );
  const shardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b294a,
      roughness: 0.82,
      metalness: 0.28,
      flatShading: true,
    })
  );

  // Top cyber-circuit floor deck constrained to island surface
  const topSurface = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(5.28, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.34,
        metalness: 0.68,
      })
    )
  );
  topSurface.rotation.x = -Math.PI / 2;
  topSurface.position.y = 0;
  group.add(topSurface);

  // Chamfered armored deck slab
  const deckRim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(5.34, 5.56, 0.26, 20)),
    deckMetalMat
  );
  deckRim.position.y = -0.135;
  group.add(deckRim);

  // Glowing perimeter energy rims
  const upperNeonRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(5.36, 0.03, 12, 72)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.82,
      })
    )
  );
  upperNeonRim.rotation.x = Math.PI / 2;
  upperNeonRim.position.y = 0.008;
  group.add(upperNeonRim);

  const lowerNeonRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(5.58, 0.022, 10, 72)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.55,
      })
    )
  );
  lowerNeonRim.rotation.x = Math.PI / 2;
  lowerNeonRim.position.y = -0.23;
  group.add(lowerNeonRim);

  // Layered rocky cliff underbelly
  const cliffTier1 = new THREE.Mesh(
    cragGeometry(trackGeo(new THREE.CylinderGeometry(5.42, 4.3, 0.92, 14, 2, false)), 0.075, 0.08, 1.3),
    cliffUpperMat
  );
  cliffTier1.position.y = -0.71;
  group.add(cliffTier1);

  const cliffTier2 = new THREE.Mesh(
    cragGeometry(trackGeo(new THREE.CylinderGeometry(4.25, 2.25, 1.45, 11, 2, false)), 0.11, 0.12, 2.9),
    cliffLowerMat
  );
  cliffTier2.position.y = -1.86;
  group.add(cliffTier2);

  const bottomSpire = new THREE.Mesh(
    cragGeometry(trackGeo(new THREE.ConeGeometry(2.15, 2.05, 8, 2)), 0.14, 0.1, 4.7),
    cliffLowerMat
  );
  bottomSpire.rotation.x = Math.PI;
  bottomSpire.position.y = -3.48;
  group.add(bottomSpire);

  // Asymmetric jutting rocky crags around cliff edge
  const cragConfigs = [
    { angle: 0.35, radius: 4.3, y: -1.1, w: 0.95, h: 1.65, rotZ: 0.16, seed: 5.1 },
    { angle: 2.05, radius: 4.4, y: -0.95, w: 0.85, h: 1.4, rotZ: -0.14, seed: 6.4 },
    { angle: 3.65, radius: 4.1, y: -1.25, w: 1.05, h: 1.75, rotZ: 0.18, seed: 7.8 },
    { angle: 5.15, radius: 4.35, y: -1.0, w: 0.82, h: 1.45, rotZ: -0.15, seed: 9.2 },
  ];
  cragConfigs.forEach((cfg) => {
    const spur = new THREE.Mesh(
      cragGeometry(trackGeo(new THREE.ConeGeometry(cfg.w, cfg.h, 6, 1)), 0.15, 0.08, cfg.seed),
      shardMat
    );
    spur.rotation.x = Math.PI;
    spur.rotation.z = cfg.rotZ;
    spur.position.set(
      Math.cos(cfg.angle) * cfg.radius,
      cfg.y,
      Math.sin(cfg.angle) * cfg.radius
    );
    group.add(spur);
  });

  // Glowing arcane thruster core at island base
  const thrusterCrystal = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.48, 0)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  thrusterCrystal.scale.set(0.75, 1.55, 0.75);
  thrusterCrystal.position.y = -4.25;
  group.add(thrusterCrystal);

  const thrusterSprite = new THREE.Sprite(
    trackMat(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  thrusterSprite.scale.set(3.2, 3.2, 1);
  thrusterSprite.position.y = -3.95;
  group.add(thrusterSprite);

  const underLight = new THREE.PointLight(0x22d3ee, 2.8, 12);
  underLight.position.set(0, -3.5, 0);
  group.add(underLight);

  // Orbiting levitation containment rings under the island
  const ringUnder1 = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.15, 0.024, 10, 64)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.65,
      })
    )
  );
  ringUnder1.rotation.x = Math.PI / 2;
  ringUnder1.rotation.y = 0.06;
  ringUnder1.position.y = -1.75;
  group.add(ringUnder1);

  const ringUnder2 = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.05, 0.02, 10, 64)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.6,
      })
    )
  );
  ringUnder2.rotation.x = Math.PI / 2;
  ringUnder2.rotation.y = -0.08;
  ringUnder2.position.y = -2.65;
  group.add(ringUnder2);

  // Floating satellite rock + rune crystal shards around perimeter
  const satellites: Array<{
    group: THREE.Group;
    crystal: THREE.Mesh;
    baseY: number;
    phase: number;
  }> = [];

  const satelliteSpecs = [
    { x: -6.35, y: 0.35, z: -2.6, s: 0.68, color: 0x10b981, phase: 0.2 },
    { x: -5.85, y: -0.95, z: 2.15, s: 0.56, color: 0x22d3ee, phase: 1.5 },
    { x: 6.4, y: 0.48, z: -2.45, s: 0.72, color: 0xa855f7, phase: 2.7 },
    { x: 5.95, y: -0.85, z: 2.25, s: 0.54, color: 0xf59e0b, phase: 3.9 },
    { x: -1.85, y: 1.85, z: -6.2, s: 0.62, color: 0x818cf8, phase: 5.1 },
  ];

  satelliteSpecs.forEach((spec, idx) => {
    const sat = new THREE.Group();
    sat.position.set(spec.x, spec.y, spec.z);

    const rock = new THREE.Mesh(
      cragGeometry(trackGeo(new THREE.ConeGeometry(0.65 * spec.s, 1.15 * spec.s, 6, 1)), 0.16, 0.08, idx + 11),
      shardMat
    );
    rock.rotation.x = Math.PI;
    rock.position.y = -0.32 * spec.s;
    sat.add(rock);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.64 * spec.s, 0.68 * spec.s, 0.14 * spec.s, 6)),
      deckMetalMat
    );
    cap.position.y = 0.26 * spec.s;
    sat.add(cap);

    const crystal = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.2 * spec.s, 0)),
      trackMat(new THREE.MeshBasicMaterial({ color: spec.color }))
    );
    crystal.scale.set(0.85, 1.5, 0.85);
    crystal.position.y = 0.68 * spec.s;
    sat.add(crystal);

    group.add(sat);
    satellites.push({ group: sat, crystal, baseY: spec.y, phase: spec.phase });
  });

  return {
    group,
    animate: (time, delta) => {
      thrusterCrystal.rotation.y += delta * 1.1;
      thrusterCrystal.position.y = -4.22 + Math.sin(time * 2.2) * 0.07;
      underLight.intensity = 2.6 + Math.sin(time * 2.8) * 0.55;

      ringUnder1.rotation.z += delta * 0.35;
      ringUnder2.rotation.z -= delta * 0.5;

      satellites.forEach((sat) => {
        sat.group.position.y = sat.baseY + Math.sin(time * 1.15 + sat.phase) * 0.18;
        sat.crystal.rotation.y += delta * 0.9;
      });
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface SpaceBackdropRig {
  group: THREE.Group;
  animate: (time: number, delta: number) => void;
  dispose: () => void;
}

export function buildSpaceBackdrop(glowTex: THREE.Texture): SpaceBackdropRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T) => {
    disposables.push(m);
    return m;
  };

  // Multi-tint spherical deep-space starfield (above & below the floating island)
  const starCount = 720;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xf8fafc),
    new THREE.Color(0x67e8f9),
    new THREE.Color(0xa5b4fc),
    new THREE.Color(0xc4b5fd),
    new THREE.Color(0xfde68a),
  ];

  for (let i = 0; i < starCount; i++) {
    const r = 16 + ((i * 73) % 30);
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(1 - (2 * ((i * 37) % starCount)) / starCount);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = palette[i % palette.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.22,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  // Soft cosmic nebula backdrop sprites
  const nebulaConfigs = [
    { x: -13, y: 4.5, z: -20, s: 18, color: 0x3b82f6, opacity: 0.22 },
    { x: 14, y: 2.5, z: -22, s: 20, color: 0x8b5cf6, opacity: 0.24 },
    { x: 0, y: -7.5, z: -18, s: 19, color: 0x06b6d4, opacity: 0.2 },
    { x: -10, y: -5.5, z: -17, s: 14, color: 0x6366f1, opacity: 0.18 },
    { x: 11, y: -4.5, z: -19, s: 15, color: 0xec4899, opacity: 0.14 },
  ];
  nebulaConfigs.forEach((n) => {
    const sprite = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: n.color,
          transparent: true,
          opacity: n.opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    sprite.position.set(n.x, n.y, n.z);
    sprite.scale.set(n.s, n.s * 0.72, 1);
    group.add(sprite);
  });

  // Distant tilted orbital ring & asteroid belt framing the island
  const orbitalBelt = new THREE.Group();
  orbitalBelt.rotation.x = 0.28;
  orbitalBelt.rotation.z = -0.18;

  const cosmicRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(14.5, 0.03, 8, 128)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.24,
      })
    )
  );
  cosmicRing.rotation.x = Math.PI / 2;
  orbitalBelt.add(cosmicRing);

  const asteroidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2949,
      roughness: 0.85,
      metalness: 0.25,
      flatShading: true,
    })
  );
  const asteroidGeo = cragGeometry(trackGeo(new THREE.DodecahedronGeometry(0.24, 0)), 0.25, 0.2, 3.3);
  const asteroids: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const rad = 14.1 + (i % 3) * 0.55;
    const asteroid = new THREE.Mesh(asteroidGeo, asteroidMat);
    asteroid.position.set(
      Math.cos(angle) * rad,
      ((i % 5) - 2) * 0.32,
      Math.sin(angle) * rad
    );
    asteroid.scale.setScalar(0.6 + (i % 4) * 0.28);
    orbitalBelt.add(asteroid);
    asteroids.push(asteroid);
  }
  group.add(orbitalBelt);

  return {
    group,
    animate: (_time, delta) => {
      starField.rotation.y += delta * 0.012;
      orbitalBelt.rotation.y += delta * 0.024;
      asteroids.forEach((a, idx) => {
        a.rotation.x += delta * (0.25 + (idx % 3) * 0.12);
        a.rotation.y += delta * (0.3 + (idx % 2) * 0.15);
      });
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
