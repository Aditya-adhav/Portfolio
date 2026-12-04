'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sparkles } from 'lucide-react';
import { stationMeta, type StationId, type ViewMode } from '@/data/portfolio';
import {
  buildAiCoreStation,
  buildCenterPedestal,
  buildCircuitTrace,
  buildCloudForgeStation,
  buildCommandTerminalStation,
  buildFloatingIsland,
  buildSpaceBackdrop,
  buildTrainingAcademyStation,
  createFloorGridTexture,
  createGlowTexture,
  createRuneCircleTexture,
  tagStationTree,
  type StationRig,
} from '@/lib/threeSceneBuilders';

export type AttackTarget = StationId | 'self';
export type WizardMove = 'spell2' | 'staff' | 'spell1' | 'roll';

export interface AttackEvent {
  target: AttackTarget;
  seq: number;
  wizardMove?: WizardMove;
}

interface CyberArcaneSceneProps {
  viewMode: ViewMode;
  activeStation: StationId | null;
  hoveredStation: StationId | null;
  modalOpen?: boolean;
  wizardActionLabel: string | null;
  zoomOffset: number;
  attackEvent: AttackEvent | null;
  onSelectStation: (id: StationId) => void;
  onHoverStation: (id: StationId | null) => void;
  onCharacterAction: () => void;
}

const STATION_ORDER: StationId[] = ['lore', 'guild', 'quests', 'training'];

const MOBILE_BADGE_LABELS: Record<StationId, string> = {
  lore: 'Info',
  guild: 'Work Exp',
  quests: 'Projects',
  training: 'Education',
};

const STATION_POSITIONS: Record<StationId, THREE.Vector3> = {
  lore: new THREE.Vector3(-4.0, 0, 1.05),
  guild: new THREE.Vector3(-1.95, 0, -2.3),
  quests: new THREE.Vector3(1.95, 0, -2.3),
  training: new THREE.Vector3(4.0, 0, 1.05),
};

const STATION_HEX_COLORS: Record<AttackTarget, number> = {
  self: 0x22d3ee,
  lore: 0x10b981,
  guild: 0x38bdf8,
  quests: 0xa855f7,
  training: 0xf59e0b,
};

interface ActiveBolt {
  mesh: THREE.Group;
  light: THREE.PointLight;
  trail: THREE.Mesh[];
  start: THREE.Vector3;
  end: THREE.Vector3;
  targetStation: StationId;
  progress: number;
  duration: number;
  colorHex: number;
}

interface ActiveShockwave {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
}

interface ActiveSpark {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  duration: number;
}

export default function CyberArcaneScene({
  viewMode,
  activeStation,
  hoveredStation,
  modalOpen = false,
  wizardActionLabel,
  zoomOffset,
  attackEvent,
  onSelectStation,
  onHoverStation,
  onCharacterAction,
}: CyberArcaneSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<AttackTarget, HTMLElement | null>>({
    self: null,
    lore: null,
    guild: null,
    quests: null,
    training: null,
  });

  const [loadingModel, setLoadingModel] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [hoveredSelf, setHoveredSelf] = useState(false);

  // Synced refs for animation loop
  const viewModeRef = useRef(viewMode);
  const activeStationRef = useRef(activeStation);
  const hoveredStationRef = useRef(hoveredStation);
  const modalOpenRef = useRef(modalOpen);
  const hoveredSelfRef = useRef(false);
  const zoomOffsetRef = useRef(zoomOffset);
  const onSelectRef = useRef(onSelectStation);
  const onHoverRef = useRef(onHoverStation);
  const onCharacterActionRef = useRef(onCharacterAction);

  useEffect(() => {
    viewModeRef.current = viewMode;
    activeStationRef.current = activeStation;
    hoveredStationRef.current = hoveredStation;
    modalOpenRef.current = modalOpen;
    zoomOffsetRef.current = zoomOffset;
    onSelectRef.current = onSelectStation;
    onHoverRef.current = onHoverStation;
    onCharacterActionRef.current = onCharacterAction;
  }, [
    viewMode,
    activeStation,
    hoveredStation,
    modalOpen,
    zoomOffset,
    onSelectStation,
    onHoverStation,
    onCharacterAction,
  ]);

  const sceneRefs = useRef<{
    scene: THREE.Scene | null;
    islandGroup: THREE.Group | null;
    characterAnchor: THREE.Group | null;
    mixer: THREE.AnimationMixer | null;
    idleAction: THREE.AnimationAction | null;
    staffAttackAction: THREE.AnimationAction | null;
    spell1Action: THREE.AnimationAction | null;
    spell2Action: THREE.AnimationAction | null;
    rollAction: THREE.AnimationAction | null;
    activeOneShot: THREE.AnimationAction | null;
    loadedModel: THREE.Group | null;
    staffTip: THREE.Object3D | null;
    staffOrbLight: THREE.PointLight | null;
    headBone: THREE.Object3D | null;
    bolts: ActiveBolt[];
    shockwaves: ActiveShockwave[];
    sparks: ActiveSpark[];
    attackTargetYaw: number | null;
    attackUntil: number;
    cameraHoldUntil: number;
    attackToggle: boolean;
  }>({
    scene: null,
    islandGroup: null,
    characterAnchor: null,
    mixer: null,
    idleAction: null,
    staffAttackAction: null,
    spell1Action: null,
    spell2Action: null,
    rollAction: null,
    activeOneShot: null,
    loadedModel: null,
    staffTip: null,
    staffOrbLight: null,
    headBone: null,
    bolts: [],
    shockwaves: [],
    sparks: [],
    attackTargetYaw: null,
    attackUntil: 0,
    cameraHoldUntil: 0,
    attackToggle: false,
  });

  // Trigger Wizard attack/cast animation + projectile bolt toward target 3D station
  useEffect(() => {
    if (!attackEvent) return;
    const refs = sceneRefs.current;
    const {
      scene,
      islandGroup,
      mixer,
      idleAction,
      staffAttackAction,
      spell1Action,
      spell2Action,
      rollAction,
      staffTip,
      staffOrbLight,
    } = refs;

    const now = performance.now();
    const target = attackEvent.target;

    if (target === 'self') {
      refs.attackTargetYaw = 0;
      refs.attackUntil = now + 1150;
    } else {
      const targetPos = STATION_POSITIONS[target];
      refs.attackTargetYaw = Math.atan2(targetPos.x, targetPos.z);
      refs.attackUntil = now + 980;
      refs.cameraHoldUntil = now + 420;
    }

    if (mixer && idleAction) {
      let nextAction: THREE.AnimationAction | null = null;
      if (target === 'self') {
        const move = attackEvent.wizardMove ?? 'spell2';
        if (move === 'staff') {
          nextAction = staffAttackAction ?? spell1Action;
        } else if (move === 'spell1') {
          nextAction = spell1Action ?? staffAttackAction;
        } else if (move === 'roll') {
          nextAction = rollAction ?? spell2Action;
        } else {
          nextAction = spell2Action ?? spell1Action;
        }
      } else {
        refs.attackToggle = !refs.attackToggle;
        nextAction = refs.attackToggle
          ? staffAttackAction ?? spell1Action
          : spell1Action ?? staffAttackAction;
      }

      if (nextAction) {
        const prev = refs.activeOneShot ?? idleAction;
        if (prev !== nextAction) {
          prev.fadeOut(0.12);
        }
        nextAction.reset();
        nextAction.setLoop(THREE.LoopOnce, 1);
        nextAction.clampWhenFinished = false;
        nextAction.fadeIn(0.12).play();
        refs.activeOneShot = nextAction;

        if (staffOrbLight) {
          staffOrbLight.intensity = 5.4;
        }

        const durationMs = Math.max((nextAction.getClip().duration - 0.16) * 1000, 620);
        const timer = window.setTimeout(() => {
          if (!refs.mixer || !refs.idleAction) return;
          if (refs.activeOneShot === nextAction) {
            nextAction.fadeOut(0.25);
            refs.idleAction.reset().fadeIn(0.25).play();
            refs.activeOneShot = null;
          }
          if (refs.staffOrbLight) {
            refs.staffOrbLight.intensity = 1.8;
          }
        }, durationMs);

        const fxParent = islandGroup ?? scene;
        if (fxParent) {
          const colorHex = STATION_HEX_COLORS[target];
          if (target === 'self') {
            const move = attackEvent.wizardMove ?? 'spell2';
            const secondaryHex =
              move === 'staff' ? 0xfbbf24 : move === 'roll' ? 0x10b981 : 0xa855f7;

            const innerRing = new THREE.Mesh(
              new THREE.RingGeometry(0.42, 0.68, 36),
              new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.92,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              })
            );
            innerRing.rotation.x = -Math.PI / 2;
            innerRing.position.set(0, 0.22, 0);
            fxParent.add(innerRing);
            refs.shockwaves.push({ mesh: innerRing, age: 0, duration: 0.6 });

            const outerRing = new THREE.Mesh(
              new THREE.RingGeometry(0.55, 0.82, 36),
              new THREE.MeshBasicMaterial({
                color: secondaryHex,
                transparent: true,
                opacity: 0.78,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              })
            );
            outerRing.rotation.x = -Math.PI / 2;
            outerRing.position.set(0, 0.2, 0);
            fxParent.add(outerRing);
            refs.shockwaves.push({ mesh: outerRing, age: 0, duration: 0.85 });

            for (let s = 0; s < 12; s++) {
              const angle = (s / 12) * Math.PI * 2;
              const spark = new THREE.Mesh(
                new THREE.SphereGeometry(0.048, 8, 8),
                new THREE.MeshBasicMaterial({
                  color: s % 2 === 0 ? colorHex : secondaryHex,
                  transparent: true,
                  opacity: 0.95,
                  blending: THREE.AdditiveBlending,
                  depthWrite: false,
                })
              );
              spark.position.set(Math.cos(angle) * 0.48, 0.65, Math.sin(angle) * 0.48);
              fxParent.add(spark);
              refs.sparks.push({
                mesh: spark,
                vel: new THREE.Vector3(
                  Math.cos(angle) * 1.45,
                  1.55 + (s % 3) * 0.45,
                  Math.sin(angle) * 1.45
                ),
                age: 0,
                duration: 0.78,
              });
            }
          } else {
            const targetPos = STATION_POSITIONS[target];
            const startPos = new THREE.Vector3();
            if (staffTip) {
              staffTip.getWorldPosition(startPos);
              if (islandGroup) {
                islandGroup.worldToLocal(startPos);
              }
            } else {
              const yaw = refs.attackTargetYaw ?? 0;
              startPos.set(Math.sin(yaw) * 0.6, 1.45, Math.cos(yaw) * 0.6);
            }

            const boltGroup = new THREE.Group();
            boltGroup.position.copy(startPos);

            const core = new THREE.Mesh(
              new THREE.SphereGeometry(0.12, 12, 12),
              new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
            );
            const halo = new THREE.Mesh(
              new THREE.SphereGeometry(0.24, 12, 12),
              new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.65,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              })
            );
            boltGroup.add(core);
            boltGroup.add(halo);

            const boltLight = new THREE.PointLight(colorHex, 3.8, 5.5);
            boltGroup.add(boltLight);
            fxParent.add(boltGroup);

            const trail: THREE.Mesh[] = [];
            for (let i = 0; i < 5; i++) {
              const seg = new THREE.Mesh(
                new THREE.SphereGeometry(0.085 - i * 0.012, 8, 8),
                new THREE.MeshBasicMaterial({
                  color: colorHex,
                  transparent: true,
                  opacity: 0.55 - i * 0.09,
                  blending: THREE.AdditiveBlending,
                  depthWrite: false,
                })
              );
              seg.position.copy(startPos);
              fxParent.add(seg);
              trail.push(seg);
            }

            refs.bolts.push({
              mesh: boltGroup,
              light: boltLight,
              trail,
              start: startPos.clone(),
              end: new THREE.Vector3(targetPos.x, 1.15, targetPos.z),
              targetStation: target,
              progress: 0,
              duration: 0.34,
              colorHex,
            });
          }
        }

        return () => window.clearTimeout(timer);
      }
    }
  }, [attackEvent]);

  // Load Wizard GLB model once scene is ready
  useEffect(() => {
    if (!sceneReady) return;
    const anchor = sceneRefs.current.characterAnchor;
    if (!anchor) return;

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoadingModel(true);
    });

    const loader = new GLTFLoader();
    loader.load(
      '/models/wizard.glb',
      (gltf) => {
        if (cancelled || !sceneRefs.current.characterAnchor) return;

        const root = gltf.scene;
        const initBox = new THREE.Box3().setFromObject(root);
        const initSize = initBox.getSize(new THREE.Vector3());
        const maxAxis = Math.max(initSize.x, initSize.y, initSize.z) || 1;
        const scale = 2.08 / maxAxis;

        // wizard.glb natively faces +Z (toward camera)
        root.scale.setScalar(scale);
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.set(-center.x, -box.min.y + 0.14, -center.z);
        root.updateMatrixWorld(true);

        let orbLight: THREE.PointLight | null = null;
        const staffTip =
          root.getObjectByName('Weapon.R_end') || root.getObjectByName('Wizard_Staff') || null;
        if (staffTip) {
          const ws = new THREE.Vector3(1, 1, 1);
          staffTip.getWorldScale(ws);
          const invX = ws.x !== 0 ? 1 / ws.x : 1;
          const invY = ws.y !== 0 ? 1 / ws.y : 1;
          const invZ = ws.z !== 0 ? 1 / ws.z : 1;

          const crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.055, 0),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
          );
          crystal.scale.set(invX, invY, invZ);
          crystal.position.set(0, 0.04 * invY, 0);
          staffTip.add(crystal);

          orbLight = new THREE.PointLight(0x22d3ee, 1.8, 3.8);
          orbLight.position.set(0, 0.06 * invY, 0);
          staffTip.add(orbLight);
        }

        tagStationTree(root, 'self');
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        sceneRefs.current.characterAnchor.add(root);
        sceneRefs.current.loadedModel = root;
        sceneRefs.current.staffTip = staffTip;
        sceneRefs.current.staffOrbLight = orbLight;
        sceneRefs.current.headBone = root.getObjectByName('Head') || null;

        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(root);
          const findClip = (needle: string) =>
            gltf.animations.find((a) => a.name.toLowerCase().includes(needle));

          const idleClip = findClip('idle_weapon') || findClip('idle') || gltf.animations[0];
          const staffClip = findClip('staff_attack') || findClip('spell1') || idleClip;
          const spell1Clip = findClip('spell1') || staffClip;
          const spell2Clip = findClip('spell2') || spell1Clip;
          const rollClip = findClip('roll') || spell2Clip;

          const idleAction = mixer.clipAction(idleClip);
          idleAction.play();

          sceneRefs.current.mixer = mixer;
          sceneRefs.current.idleAction = idleAction;
          sceneRefs.current.staffAttackAction = mixer.clipAction(staffClip);
          sceneRefs.current.spell1Action = mixer.clipAction(spell1Clip);
          sceneRefs.current.spell2Action = mixer.clipAction(spell2Clip);
          sceneRefs.current.rollAction = mixer.clipAction(rollClip);
        }

        setLoadingModel(false);
      },
      undefined,
      () => {
        if (!cancelled) setLoadingModel(false);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [sceneReady]);

  // Main Three.js World Setup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const refs = sceneRefs.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      queueMicrotask(() => {
        setWebglUnavailable(true);
        setLoadingModel(false);
      });
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030510);
    scene.fog = new THREE.Fog(0x030510, 28, 66);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 3.25, 11.8);

    scene.add(new THREE.AmbientLight(0x8bb4ff, 0.96));

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.9);
    keyLight.position.set(4, 9, 6);
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight(0x22d3ee, 2.3);
    cyanRim.position.set(-5, 4, -4);
    scene.add(cyanRim);

    const violetRim = new THREE.DirectionalLight(0x8b5cf6, 1.8);
    violetRim.position.set(5, 3.5, -5);
    scene.add(violetRim);

    const underBounce = new THREE.DirectionalLight(0x38bdf8, 0.9);
    underBounce.position.set(0, -6, 3);
    scene.add(underBounce);

    const centerFill = new THREE.PointLight(0x38bdf8, 1.65, 8);
    centerFill.position.set(0, 1.2, 1.6);

    // Deep-Space Backdrop (stars, nebula clouds, distant orbital ring & asteroids)
    const floorTex = createFloorGridTexture();
    const glowTex = createGlowTexture();
    const spaceBackdrop = buildSpaceBackdrop(glowTex);
    scene.add(spaceBackdrop.group);

    // Levitating Floating Island Group (all 3D hub platforms, wizard & stations hover together)
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);
    refs.islandGroup = islandGroup;

    const floatingIsland = buildFloatingIsland(floorTex, glowTex);
    islandGroup.add(floatingIsland.group);
    islandGroup.add(centerFill);

    // Center Mage Pedestal & Character Anchor
    const runeTex = createRuneCircleTexture('#22d3ee', '#818cf8');
    const centerPedestal = buildCenterPedestal(runeTex);
    tagStationTree(centerPedestal.group, 'self');
    islandGroup.add(centerPedestal.group);

    const characterAnchor = new THREE.Group();
    islandGroup.add(characterAnchor);

    refs.scene = scene;
    refs.characterAnchor = characterAnchor;
    queueMicrotask(() => setSceneReady(true));

    // 4 Core Pillar 3D Stations: Info (Lore), Work Exp (Guild), Projects (Quests), Education (Training)
    const stationRigs: Record<StationId, StationRig> = {
      lore: buildCommandTerminalStation(STATION_POSITIONS.lore, runeTex),
      guild: buildCloudForgeStation(STATION_POSITIONS.guild, runeTex),
      quests: buildAiCoreStation(STATION_POSITIONS.quests, runeTex),
      training: buildTrainingAcademyStation(STATION_POSITIONS.training, runeTex),
    };

    const stationsWrapper = new THREE.Group();
    islandGroup.add(stationsWrapper);

    const traces: {
      id: StationId;
      line: THREE.Mesh;
      pulseDot: THREE.Mesh;
      curve: THREE.CatmullRomCurve3;
      phase: number;
    }[] = [];

    STATION_ORDER.forEach((id, idx) => {
      const rig = stationRigs[id];
      tagStationTree(rig.group, id);
      stationsWrapper.add(rig.group);

      const targetPos = STATION_POSITIONS[id];
      const mid1 = new THREE.Vector3(targetPos.x * 0.42, 0.02, targetPos.z * 0.25);
      const mid2 = new THREE.Vector3(targetPos.x * 0.72, 0.02, targetPos.z * 0.82);

      const trace = buildCircuitTrace(
        [
          new THREE.Vector3(0, 0.02, 0),
          mid1,
          mid2,
          new THREE.Vector3(targetPos.x, 0.02, targetPos.z),
        ],
        STATION_HEX_COLORS[id]
      );
      stationsWrapper.add(trace.line);
      stationsWrapper.add(trace.pulseDot);
      traces.push({ id, ...trace, phase: idx * 0.25 });
    });

    // Recursive Raycasting against Wizard + 4 Stations
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const cursorNDC = new THREE.Vector2();
    const hitRoots: THREE.Object3D[] = [
      centerPedestal.group,
      characterAnchor,
      ...STATION_ORDER.map((id) => stationRigs[id].group),
    ];

    let isDragging = false;
    let startedOnCanvas = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let targetOrbitYaw = 0;
    let currentOrbitYaw = 0;
    let targetOrbitPitch = 0;
    let currentOrbitPitch = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    let smoothCursorHeadYaw = 0;
    let smoothCursorHeadPitch = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      cursorNDC.set(
        THREE.MathUtils.clamp(pointer.x, -1, 1),
        THREE.MathUtils.clamp(pointer.y, -1, 1)
      );
    };

    const pickTarget = (): AttackTarget | null => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitRoots, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData?.stationId) {
            return obj.userData.stationId as AttackTarget;
          }
          obj = obj.parent;
        }
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      startedOnCanvas = e.target === dom;
      if (!startedOnCanvas) return;
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e);
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        dragDistance += Math.abs(dx) + Math.abs(dy);
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        targetOrbitYaw = THREE.MathUtils.clamp(targetOrbitYaw - dx * 0.0045, -0.65, 0.65);
        targetOrbitPitch = THREE.MathUtils.clamp(targetOrbitPitch + dy * 0.0028, -0.35, 0.42);
      } else {
        parallaxX = cursorNDC.x * 0.25;
        parallaxY = cursorNDC.y * 0.14;
      }

      if (!isDragging && e.target !== dom) {
        if (hoveredStationRef.current !== null) onHoverRef.current(null);
        if (hoveredSelfRef.current) {
          hoveredSelfRef.current = false;
          setHoveredSelf(false);
        }
        renderer.domElement.style.cursor = 'default';
        return;
      }

      if (viewModeRef.current === 'hub') {
        const hit = pickTarget();
        const hoverStation: StationId | null = hit === 'self' ? null : hit;
        if (hoverStation !== hoveredStationRef.current) {
          onHoverRef.current(hoverStation);
        }
        const nextSelfHovered = hit === 'self';
        if (nextSelfHovered !== hoveredSelfRef.current) {
          hoveredSelfRef.current = nextSelfHovered;
          setHoveredSelf(nextSelfHovered);
        }
        renderer.domElement.style.cursor = hit ? 'pointer' : isDragging ? 'grabbing' : 'grab';
      } else {
        if (hoveredStationRef.current !== null) onHoverRef.current(null);
        if (hoveredSelfRef.current) {
          hoveredSelfRef.current = false;
          setHoveredSelf(false);
        }
        renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const canClick = startedOnCanvas && dragDistance < 14 && e.target === dom;
      startedOnCanvas = false;
      isDragging = false;
      if (canClick && viewModeRef.current === 'hub') {
        updatePointer(e);
        const hit = pickTarget();
        if (hit === 'self') {
          onCharacterActionRef.current();
        } else if (hit) {
          onSelectRef.current(hit);
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const currentCamPos = new THREE.Vector3(0, 3.25, 11.8);
    const currentLookAt = new THREE.Vector3(0, -0.5, -0.35);
    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    const tempVec = new THREE.Vector3();

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const nowMs = performance.now();

      if (refs.mixer) {
        refs.mixer.update(delta);
      }

      currentOrbitYaw += (targetOrbitYaw - currentOrbitYaw) * 0.08;
      currentOrbitPitch += (targetOrbitPitch - currentOrbitPitch) * 0.08;

      if (centerPedestal.runeDisc) {
        centerPedestal.runeDisc.rotation.z += delta * 0.35;
      }
      centerPedestal.ringMesh.rotation.z -= delta * 0.25;
      centerPedestal.outerRing.rotation.z += delta * 0.18;

      // Wizard cursor tracking + attack rotation
      const isAttacking = nowMs < refs.attackUntil && refs.attackTargetYaw !== null;
      const inSkillTree = viewModeRef.current === 'skill-tree';

      if (refs.loadedModel) {
        const desiredBodyYaw = isAttacking
          ? (refs.attackTargetYaw as number)
          : inSkillTree
          ? currentOrbitYaw * 0.4 + cursorNDC.x * 0.55
          : cursorNDC.x * 0.85;

        let diff = desiredBodyYaw - characterAnchor.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        characterAnchor.rotation.y += diff * (isAttacking ? 0.22 : 0.09);

        const canAimHead = !isAttacking && refs.activeOneShot === null;
        const targetHeadYaw = canAimHead
          ? THREE.MathUtils.clamp(cursorNDC.x * 0.35, -0.45, 0.45)
          : 0;
        const targetHeadPitch = canAimHead
          ? THREE.MathUtils.clamp(-cursorNDC.y * 0.22, -0.25, 0.25)
          : 0;
        smoothCursorHeadYaw += (targetHeadYaw - smoothCursorHeadYaw) * 0.12;
        smoothCursorHeadPitch += (targetHeadPitch - smoothCursorHeadPitch) * 0.12;

        if (refs.headBone && canAimHead) {
          refs.headBone.rotation.y += smoothCursorHeadYaw;
          refs.headBone.rotation.x += smoothCursorHeadPitch;
        }
      }

      // Active projectile bolts
      for (let i = refs.bolts.length - 1; i >= 0; i--) {
        const bolt = refs.bolts[i];
        bolt.progress += delta / bolt.duration;
        const t = Math.min(bolt.progress, 1);

        bolt.mesh.position.lerpVectors(bolt.start, bolt.end, t);
        bolt.mesh.position.y += Math.sin(t * Math.PI) * 0.65;

        bolt.trail.forEach((seg, idx) => {
          const lagT = Math.max(t - (idx + 1) * 0.065, 0);
          seg.position.lerpVectors(bolt.start, bolt.end, lagT);
          seg.position.y += Math.sin(lagT * Math.PI) * 0.65;
        });

        if (t >= 1) {
          const ringMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.45, 0.72, 36),
            new THREE.MeshBasicMaterial({
              color: bolt.colorHex,
              transparent: true,
              opacity: 0.95,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.set(bolt.end.x, 0.22, bolt.end.z);
          islandGroup.add(ringMesh);
          refs.shockwaves.push({ mesh: ringMesh, age: 0, duration: 0.55 });

          stationRigs[bolt.targetStation].pulseLight.intensity = 5.5;

          bolt.mesh.parent?.remove(bolt.mesh);
          bolt.mesh.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              (c as THREE.Mesh).geometry.dispose();
              ((c as THREE.Mesh).material as THREE.Material).dispose();
            }
          });
          bolt.trail.forEach((seg) => {
            seg.parent?.remove(seg);
            seg.geometry.dispose();
            (seg.material as THREE.Material).dispose();
          });
          refs.bolts.splice(i, 1);
        }
      }

      // Shockwaves
      for (let i = refs.shockwaves.length - 1; i >= 0; i--) {
        const sw = refs.shockwaves[i];
        sw.age += delta;
        const p = Math.min(sw.age / sw.duration, 1);
        const s = 1 + p * 2.6;
        sw.mesh.scale.set(s, s, 1);
        (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.9;
        if (p >= 1) {
          sw.mesh.parent?.remove(sw.mesh);
          sw.mesh.geometry.dispose();
          (sw.mesh.material as THREE.Material).dispose();
          refs.shockwaves.splice(i, 1);
        }
      }

      // Arcane Sparks
      for (let i = refs.sparks.length - 1; i >= 0; i--) {
        const sp = refs.sparks[i];
        sp.age += delta;
        const p = Math.min(sp.age / sp.duration, 1);
        sp.mesh.position.addScaledVector(sp.vel, delta);
        sp.vel.multiplyScalar(0.95);
        sp.mesh.scale.setScalar(Math.max(1 - p * 0.85, 0.1));
        (sp.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.95;
        if (p >= 1) {
          sp.mesh.parent?.remove(sp.mesh);
          sp.mesh.geometry.dispose();
          (sp.mesh.material as THREE.Material).dispose();
          refs.sparks.splice(i, 1);
        }
      }

      // Levitate the entire island platform subtly & animate deep-space backdrop
      const floatOffset = inSkillTree ? 0 : Math.sin(elapsed * 0.85) * 0.065;
      islandGroup.position.y = floatOffset;
      floatingIsland.animate(elapsed, delta);
      spaceBackdrop.animate(elapsed, delta);

      const targetStationScale = inSkillTree ? 0.001 : 1.0;
      stationsWrapper.scale.lerp(
        tempVec.set(targetStationScale, targetStationScale, targetStationScale),
        0.1
      );
      stationsWrapper.visible = stationsWrapper.scale.x > 0.03;

      const active = activeStationRef.current;
      const hovered = hoveredStationRef.current;

      STATION_ORDER.forEach((id) => {
        const rig = stationRigs[id];
        const isHighlighted = active === id || hovered === id;
        rig.animate(elapsed, delta, isHighlighted);
      });

      traces.forEach((t) => {
        const tProgress = (elapsed * 0.38 + t.phase) % 1;
        t.curve.getPointAt(tProgress, t.pulseDot.position);
        const isHighlighted = active === t.id || hovered === t.id;
        (t.line.material as THREE.MeshBasicMaterial).opacity = isHighlighted ? 0.92 : 0.38;
        t.pulseDot.scale.setScalar(isHighlighted ? 1.55 : 0.95);
      });

      // Camera framing
      const vw = container.clientWidth || window.innerWidth;
      const vh = container.clientHeight || window.innerHeight;
      const aspect = vw / Math.max(vh, 1);
      const targetFov = aspect < 0.75 ? 60 : 44;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      const isWide = vw >= 768;
      const zAdj = zoomOffsetRef.current;

      // Adapt hub distance for portrait mobile & wide desktop so the island fills the screen crisply
      const hubRadius =
        aspect < 1
          ? Math.max(16.8, 8.2 / Math.max(aspect, 0.44)) + zAdj
          : (vw < 1024 ? 12.8 : 11.8) + zAdj;
      const hubCamY = aspect < 1 ? 4.4 : 3.25;
      const hubLookY = aspect < 1 ? -0.15 : -0.5;

      if (inSkillTree) {
        desiredCamPos.set(
          Math.sin(currentOrbitYaw) * (5.8 + zAdj),
          1.85 + currentOrbitPitch * 1.4,
          Math.cos(currentOrbitYaw) * (5.8 + zAdj)
        );
        desiredLookAt.set(0, 1.32, 0);
      } else if (nowMs < refs.cameraHoldUntil) {
        desiredCamPos.set(
          Math.sin(currentOrbitYaw) * hubRadius + parallaxX * 0.3,
          hubCamY + currentOrbitPitch * 2.0,
          Math.cos(currentOrbitYaw) * hubRadius - 0.1
        );
        desiredLookAt.set(0, hubLookY, -0.35);
      } else if (active) {
        const sp = STATION_POSITIONS[active];
        const offsetX = active === 'lore' ? 1.25 : 0.95;
        desiredCamPos.set(
          sp.x + (isWide ? offsetX : 0) + parallaxX * 0.25,
          2.15 + floatOffset + parallaxY * 0.2,
          sp.z + 3.55 + zAdj
        );
        desiredLookAt.set(sp.x + (isWide ? offsetX * 0.95 : 0), 1.12 + floatOffset, sp.z);
      } else {
        desiredCamPos.set(
          Math.sin(currentOrbitYaw) * hubRadius + parallaxX * 0.45,
          hubCamY + currentOrbitPitch * 2.2 + parallaxY * 0.25,
          Math.cos(currentOrbitYaw) * hubRadius - 0.1
        );
        desiredLookAt.set(0, hubLookY, -0.35);
      }

      currentCamPos.lerp(desiredCamPos, 0.08);
      currentLookAt.lerp(desiredLookAt, 0.09);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);

      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;
      const minY = 82;
      const maxY = ch - (cw < 640 ? 156 : 92);

      const updateProjectedBadge = (id: AttackTarget, worldPos: THREE.Vector3) => {
        const el = labelRefs.current[id];
        if (!el) return;
        if (inSkillTree || active !== null || modalOpenRef.current) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        tempVec.set(worldPos.x, worldPos.y + floatOffset, worldPos.z).project(camera);
        if (tempVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        const halfW = (el.offsetWidth || 160) / 2 + 10;
        const rawX = (tempVec.x * 0.5 + 0.5) * cw;
        const rawY = (-tempVec.y * 0.5 + 0.5) * ch;
        const sx = Math.round(Math.max(halfW, Math.min(cw - halfW, rawX)));
        const sy = Math.round(Math.max(minY, Math.min(maxY, rawY)));
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      };

      STATION_ORDER.forEach((id) => {
        updateProjectedBadge(id, stationRigs[id].anchorWorld);
      });
      updateProjectedBadge('self', new THREE.Vector3(0, 0.14, 1.48));
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      floatingIsland.dispose();
      spaceBackdrop.dispose();
      pmrem.dispose();
      envTex.dispose();
      floorTex.dispose();
      glowTex.dispose();
      runeTex.dispose();
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      refs.scene = null;
      refs.islandGroup = null;
      refs.characterAnchor = null;
      refs.bolts = [];
      refs.shockwaves = [];
      refs.sparks = [];
      setSceneReady(false);
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#050814] text-center px-6">
        <div className="cyber-glass rounded-2xl p-6 max-w-md">
          <Sparkles className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-white mb-2">
            3D Viewport Unavailable
          </h2>
          <p className="text-sm text-slate-300">
            WebGL is disabled in this browser context. You can still inspect Lore, Work Exp,
            Projects, Education, and the Skill Tree from the navigation controls.
          </p>
        </div>
      </div>
    );
  }

  const dotColor: Record<StationId, string> = {
    lore: 'bg-emerald-400 shadow-[0_0_8px_#10b981]',
    guild: 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]',
    quests: 'bg-violet-400 shadow-[0_0_8px_#a855f7]',
    training: 'bg-amber-400 shadow-[0_0_8px_#f59e0b]',
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(4, 7, 17, 0.65) 100%)',
        }}
      />

      {loadingModel && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
          <div className="cyber-glass px-4 py-2.5 rounded-full flex items-center gap-2.5 text-xs font-mono tracking-wider text-cyan-200">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            LOADING CLOUD / SOFTWARE ENGINEER...
          </div>
        </div>
      )}

      {/* Minimal Projected 3D Station Badges */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${
          modalOpen ? 'hidden' : ''
        }`}
      >
        {STATION_ORDER.map((id) => {
          const st = stationMeta[id];
          const isFocused = hoveredStation === id || activeStation === id;
          return (
            <button
              key={id}
              type="button"
              ref={(el) => {
                labelRefs.current[id] = el;
              }}
              onClick={() => onSelectStation(id)}
              onMouseEnter={() => onHoverStation(id)}
              onMouseLeave={() => onHoverStation(null)}
              style={{ opacity: 0 }}
              className={`absolute top-0 left-0 transition-opacity duration-200 group cursor-pointer ${
                isFocused ? 'z-20' : 'z-10'
              }`}
            >
              <div
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg border transition-all duration-200 flex flex-col items-center ${
                  isFocused
                    ? 'bg-cyan-950 border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.5)] scale-105'
                    : 'bg-[#070e26]/95 border-cyan-400/50 hover:border-cyan-300 shadow-[0_8px_20px_rgba(0,0,0,0.72)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor[id]} animate-pulse`} />
                  <span className="font-display text-xs font-bold tracking-[0.06em] sm:tracking-[0.11em] text-white whitespace-nowrap">
                    <span className="sm:hidden">{MOBILE_BADGE_LABELS[id]}</span>
                    <span className="hidden sm:inline">{st.label}</span>
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] font-mono text-cyan-200 whitespace-nowrap">
                  {st.statusText}
                </span>
              </div>
              <div className="w-px h-3 mx-auto bg-gradient-to-b from-cyan-400/70 to-transparent" />
            </button>
          );
        })}

        {/* Central Action Pill for Wizard -> Triggers Wizard Action */}
        <button
          type="button"
          ref={(el) => {
            labelRefs.current.self = el;
          }}
          onClick={onCharacterAction}
          onMouseEnter={() => setHoveredSelf(true)}
          onMouseLeave={() => setHoveredSelf(false)}
          style={{ opacity: 0 }}
          className={`absolute top-0 left-0 transition-all duration-200 z-10 px-4 py-1.5 rounded-full bg-[#070e26]/95 border text-xs font-mono font-semibold tracking-[0.12em] cursor-pointer whitespace-nowrap shadow-[0_8px_22px_rgba(0,0,0,0.7)] ${
            wizardActionLabel
              ? 'border-cyan-300 bg-cyan-950 text-white shadow-[0_0_24px_rgba(34,211,238,0.65)] scale-105'
              : hoveredSelf
              ? 'border-cyan-300 text-white shadow-[0_0_20px_rgba(34,211,238,0.45)]'
              : 'border-cyan-400/55 text-cyan-100 hover:border-cyan-300 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.45)]'
          }`}
        >
          {wizardActionLabel ?? 'CLICK TO INTERACT'}
        </button>
      </div>
    </div>
  );
}
