import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ChevronDown, ChevronUp, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { CATEGORY_LABELS, FABRIC_COLORS } from '../data/apparel';
import { FabricColor, GarmentCategory } from '../types/apparel';

export type CameraPreset = 'hero' | 'front' | 'side' | 'rear' | 'detail';

interface Showroom3DProps {
  category: GarmentCategory;
  color: FabricColor;
  onChangeCategory?: (cat: GarmentCategory) => void;
  onChangeColor?: (color: FabricColor) => void;
  compact?: boolean;
  isDark?: boolean;
  title?: string;
  subtitle?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { labelUz: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { labelUz: '3/4 Ko‘rinish', pos: [1.55, 1.48, 2.25], target: [0, 1.15, 0] },
  front: { labelUz: 'Old', pos: [0.01, 1.28, 2.55], target: [0, 1.15, 0] },
  side: { labelUz: 'Yon', pos: [2.55, 1.28, 0.01], target: [0, 1.15, 0] },
  rear: { labelUz: 'Orqa', pos: [0.01, 1.32, -2.55], target: [0, 1.15, 0] },
  detail: { labelUz: 'Yoqa / Detal', pos: [0.65, 1.56, 1.18], target: [0, 1.36, 0.08] },
};

// Pre-allocated scratch helpers (Zero GC inside render loop)
const _scratchColor = new THREE.Color();
const _scratchTargetPos = new THREE.Vector3();
const _scratchTargetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBoutiqueFloorTexture(maxAnisotropy: number, isDark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 16, cx, cy, size * 0.5);
  if (isDark) {
    grad.addColorStop(0, '#222630');
    grad.addColorStop(0.6, '#181B22');
    grad.addColorStop(1, '#0E1014');
  } else {
    grad.addColorStop(0, '#F5F3EE');
    grad.addColorStop(0.65, '#ECEAE3');
    grad.addColorStop(1, '#E2DFD7');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(17,19,21,0.05)';
  ctx.lineWidth = 1.2;
  for (const r of [85, 150, 215]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.46)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricWeaveBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = alt ? '#989898' : '#585858';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

interface GarmentAssembly {
  root: THREE.Group;
  fabricMat: THREE.MeshPhysicalMaterial;
  leftSleeve: THREE.Group;
  rightSleeve: THREE.Group;
  collarGroup: THREE.Group;
  frontAccentGroup: THREE.Group;
  basePositions: {
    leftSleeveX: number;
    rightSleeveX: number;
    collarY: number;
    frontZ: number;
  };
  dispose: () => void;
}

function buildProceduralGarment(
  category: GarmentCategory,
  color: FabricColor,
  weaveBump: THREE.CanvasTexture
): GarmentAssembly {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Materials with realistic roughness/metalness contrast
  const fabricMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color.hex),
      roughness: color.roughness,
      metalness: 0.04,
      sheen: color.sheen,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xffffff),
      bumpMap: weaveBump,
      bumpScale: 0.008,
    })
  );

  const linenCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3dccf,
      roughness: 0.92,
      metalness: 0.02,
      bumpMap: weaveBump,
      bumpScale: 0.006,
    })
  );

  const walnutWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c3d28,
      roughness: 0.42,
      metalness: 0.06,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc5a059,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.25,
    })
  );

  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.22,
      metalness: 0.92,
    })
  );

  const ribKnitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(color.hex).multiplyScalar(0.88),
      roughness: 0.94,
      metalness: 0.0,
      bumpMap: weaveBump,
      bumpScale: 0.014,
    })
  );

  const hornButtonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x292524,
      roughness: 0.3,
      metalness: 0.15,
    })
  );

  // 1. Tailor Mannequin Stand (ground-pivoted at y=0)
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.96, 20));
  const pole = new THREE.Mesh(poleGeo, steelMat);
  pole.position.y = 0.48;
  pole.castShadow = true;
  root.add(pole);

  const brassCollarGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 24));
  const brassCollar = new THREE.Mesh(brassCollarGeo, brassMat);
  brassCollar.position.y = 0.78;
  root.add(brassCollar);

  // 2. Sculpted Mannequin Torso Core (LatheGeometry)
  const torsoPts = [
    new THREE.Vector2(0.0, 0.76),
    new THREE.Vector2(0.17, 0.78),
    new THREE.Vector2(0.19, 0.95),
    new THREE.Vector2(0.17, 1.12),
    new THREE.Vector2(0.22, 1.32),
    new THREE.Vector2(0.19, 1.44),
    new THREE.Vector2(0.08, 1.50),
    new THREE.Vector2(0.075, 1.58),
    new THREE.Vector2(0.0, 1.59),
  ];
  const coreGeo = trackGeo(new THREE.LatheGeometry(torsoPts, 36));
  coreGeo.scale(1.18, 1, 0.76);
  const coreMesh = new THREE.Mesh(coreGeo, linenCoreMat);
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  root.add(coreMesh);

  // 3. Turned Walnut Neck Finial
  const finialPts = [
    new THREE.Vector2(0.0, 1.58),
    new THREE.Vector2(0.072, 1.59),
    new THREE.Vector2(0.045, 1.63),
    new THREE.Vector2(0.056, 1.68),
    new THREE.Vector2(0.0, 1.71),
  ];
  const finialGeo = trackGeo(new THREE.LatheGeometry(finialPts, 28));
  const finialMesh = new THREE.Mesh(finialGeo, walnutWoodMat);
  finialMesh.castShadow = true;
  root.add(finialMesh);

  const leftSleeve = new THREE.Group();
  const rightSleeve = new THREE.Group();
  const collarGroup = new THREE.Group();
  const frontAccentGroup = new THREE.Group();

  const leftSleeveX = -0.255;
  const rightSleeveX = 0.255;
  const collarY = 1.47;
  const frontZ = 0.165;

  if (category === 'shim') {
    // Minimalist Trouser Display on Brass Hanger Bar
    const barGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 16));
    barGeo.rotateZ(Math.PI / 2);
    const bar = new THREE.Mesh(barGeo, brassMat);
    bar.position.y = 1.18;
    root.add(bar);

    const waistGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.185, 0.12, 28));
    waistGeo.scale(1.22, 1, 0.74);
    const waist = new THREE.Mesh(waistGeo, fabricMat);
    waist.position.y = 1.12;
    waist.castShadow = true;
    root.add(waist);

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.072, 0.88, 24));
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, fabricMat);
      leg.position.set(side * 0.105, 0.66, 0);
      leg.scale.set(1, 1, 0.88);
      leg.castShadow = true;
      root.add(leg);
    }

    const beltBtnGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16));
    beltBtnGeo.rotateX(Math.PI / 2);
    const beltBtn = new THREE.Mesh(beltBtnGeo, hornButtonMat);
    beltBtn.position.set(0, 1.13, 0.145);
    frontAccentGroup.add(beltBtn);
  } else {
    // Upper-body Tailored Garments (Kostyum, Palto, Kurtka, Sviter)
    const isLongCoat = category === 'palto';
    const isJacket = category === 'kurtka';
    const isSweater = category === 'sviter';

    const hemY = isLongCoat ? 0.56 : isJacket ? 0.84 : 0.78;
    const hemRadius = isLongCoat ? 0.25 : 0.205;

    const shellPts = [
      new THREE.Vector2(hemRadius, hemY),
      new THREE.Vector2(0.195, 0.96),
      new THREE.Vector2(0.185, 1.12),
      new THREE.Vector2(0.24, 1.33),
      new THREE.Vector2(0.21, 1.45),
      new THREE.Vector2(0.11, 1.49),
    ];
    const shellGeo = trackGeo(new THREE.LatheGeometry(shellPts, 38));
    shellGeo.scale(1.22, 1, 0.78);
    const shellMesh = new THREE.Mesh(shellGeo, fabricMat);
    shellMesh.castShadow = true;
    shellMesh.receiveShadow = true;
    root.add(shellMesh);

    // Sculpted Left & Right Sleeves
    const sleeveLen = isLongCoat ? 0.62 : 0.58;
    const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.056, sleeveLen, 24));
    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.058, 0.056, 0.055, 24));
    const cuffBtnGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12));
    cuffBtnGeo.rotateZ(Math.PI / 2);

    const buildSleeve = (target: THREE.Group, side: -1 | 1) => {
      const arm = new THREE.Mesh(sleeveGeo, fabricMat);
      arm.position.set(side * 0.04, -sleeveLen / 2 + 0.04, 0);
      arm.rotation.z = side * 0.14;
      arm.castShadow = true;
      target.add(arm);

      if (isJacket || isSweater) {
        const ribCuff = new THREE.Mesh(cuffGeo, ribKnitMat);
        ribCuff.position.set(side * 0.08, -sleeveLen + 0.045, 0);
        ribCuff.rotation.z = side * 0.14;
        target.add(ribCuff);
      } else {
        for (let b = 0; b < 3; b++) {
          const btn = new THREE.Mesh(cuffBtnGeo, hornButtonMat);
          btn.position.set(side * (0.08 + 0.052), -sleeveLen + 0.08 + b * 0.025, 0.02);
          target.add(btn);
        }
      }
      target.position.set(side === -1 ? leftSleeveX : rightSleeveX, 1.38, 0);
    };

    buildSleeve(leftSleeve, -1);
    buildSleeve(rightSleeve, 1);

    // Collar Group
    if (isSweater) {
      const crewCollarGeo = trackGeo(new THREE.TorusGeometry(0.115, 0.028, 16, 36));
      crewCollarGeo.rotateX(Math.PI / 2);
      crewCollarGeo.scale(1.12, 0.85, 1);
      const crewCollar = new THREE.Mesh(crewCollarGeo, ribKnitMat);
      collarGroup.add(crewCollar);

      const ribHemGeo = trackGeo(new THREE.CylinderGeometry(0.208, 0.205, 0.06, 36));
      ribHemGeo.scale(1.22, 1, 0.78);
      const ribHem = new THREE.Mesh(ribHemGeo, ribKnitMat);
      ribHem.position.y = hemY - collarY + 0.025;
      collarGroup.add(ribHem);
    } else if (isJacket) {
      const bomberCollarGeo = trackGeo(new THREE.CylinderGeometry(0.125, 0.135, 0.065, 32, 1, true));
      bomberCollarGeo.scale(1.12, 1, 0.85);
      const bomberCollar = new THREE.Mesh(bomberCollarGeo, ribKnitMat);
      bomberCollar.position.y = 0.03;
      collarGroup.add(bomberCollar);

      const ribHemGeo = trackGeo(new THREE.CylinderGeometry(0.208, 0.202, 0.065, 36));
      ribHemGeo.scale(1.22, 1, 0.78);
      const ribHem = new THREE.Mesh(ribHemGeo, ribKnitMat);
      ribHem.position.y = hemY - collarY + 0.03;
      collarGroup.add(ribHem);
    } else {
      // Tailored Suit / Coat Collar & Notched Lapels
      const collarWrapGeo = trackGeo(new THREE.TorusGeometry(0.118, 0.024, 14, 32, Math.PI * 1.45));
      collarWrapGeo.rotateX(Math.PI / 2);
      collarWrapGeo.rotateZ(-Math.PI * 0.22);
      collarWrapGeo.scale(1.12, 0.85, 1);
      const collarWrap = new THREE.Mesh(collarWrapGeo, fabricMat);
      collarGroup.add(collarWrap);

      const lapelShape = new THREE.Shape();
      lapelShape.moveTo(0, 0);
      lapelShape.lineTo(0.065, -0.02);
      lapelShape.lineTo(0.04, -0.18);
      lapelShape.lineTo(0.08, -0.22);
      lapelShape.lineTo(0.01, -0.34);
      lapelShape.lineTo(-0.01, 0);
      const lapelGeo = trackGeo(
        new THREE.ExtrudeGeometry(lapelShape, {
          depth: 0.018,
          bevelEnabled: true,
          bevelThickness: 0.005,
          bevelSize: 0.004,
          bevelSegments: 2,
        })
      );

      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(lapelGeo, fabricMat);
        lapel.position.set(side * 0.078, 1.44 - collarY, 0.145);
        lapel.scale.x = side === -1 ? 1 : -1;
        lapel.rotation.y = side * -0.32;
        lapel.rotation.x = -0.1;
        lapel.castShadow = true;
        collarGroup.add(lapel);
      }
    }
    collarGroup.position.set(0, collarY, 0);

    // Front Accents (Buttons, Zipper, Pocket Square, Belt)
    if (isJacket) {
      const zipGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.56, 0.016));
      const zip = new THREE.Mesh(zipGeo, steelMat);
      zip.position.set(0, 1.15, 0.02);
      frontAccentGroup.add(zip);

      const pullGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.04, 0.024));
      const pull = new THREE.Mesh(pullGeo, brassMat);
      pull.position.set(0, 1.41, 0.026);
      frontAccentGroup.add(pull);
    } else if (!isSweater) {
      // Horn Buttons
      const btnGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 18));
      btnGeo.rotateX(Math.PI / 2);
      const btnHeights = isLongCoat ? [1.14, 1.0, 0.86] : [1.13, 0.99];
      for (const by of btnHeights) {
        const btn = new THREE.Mesh(btnGeo, hornButtonMat);
        btn.position.set(0, by, 0.01);
        frontAccentGroup.add(btn);
      }

      // Silk Pocket Square (for Kostyum)
      if (category === 'kostyum') {
        const pocketGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.018, 0.015));
        const pocket = new THREE.Mesh(pocketGeo, fabricMat);
        pocket.position.set(0.115, 1.24, 0.0);
        pocket.rotation.z = -0.06;
        frontAccentGroup.add(pocket);

        const silkGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.028, 0.01));
        const silkMat = trackMat(
          new THREE.MeshPhysicalMaterial({
            color: 0xf5f5f4,
            roughness: 0.25,
            sheen: 0.9,
          })
        );
        const silk = new THREE.Mesh(silkGeo, silkMat);
        silk.position.set(0.115, 1.255, 0.002);
        silk.rotation.z = 0.08;
        frontAccentGroup.add(silk);
      }
    }
    frontAccentGroup.position.set(0, 0, frontZ);
  }

  root.add(leftSleeve);
  root.add(rightSleeve);
  root.add(collarGroup);
  root.add(frontAccentGroup);

  return {
    root,
    fabricMat,
    leftSleeve,
    rightSleeve,
    collarGroup,
    frontAccentGroup,
    basePositions: {
      leftSleeveX,
      rightSleeveX,
      collarY,
      frontZ,
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export const Showroom3D: React.FC<Showroom3DProps> = ({
  category,
  color,
  onChangeCategory,
  onChangeColor,
  compact = false,
  isDark = false,
  title,
  subtitle,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const stateRef = useRef({
    category,
    color,
    autoRotate,
    explodeAmount,
    isDark,
    presetTarget: null as CameraPreset | null,
  });

  useEffect(() => {
    stateRef.current.category = category;
  }, [category]);

  useEffect(() => {
    stateRef.current.color = color;
  }, [color]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    stateRef.current.explodeAmount = explodeAmount;
  }, [explodeAmount]);

  useEffect(() => {
    stateRef.current.isDark = isDark;
  }, [isDark]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    stateRef.current.presetTarget = preset;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const scene = new THREE.Scene();
    const initBg = stateRef.current.isDark ? 0x101319 : 0xeceae3;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.FogExp2(initBg, 0.06);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x78716c, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(3.5, 5.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.015;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.85);
    rimLight.position.set(-3.2, 3.0, -3.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.0, 3.8, 2.4);
      softbox.position.set(0, 3.2, 1.4);
      softbox.lookAt(0, 1.1, 0);
      scene.add(softbox);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let floorTex = createBoutiqueFloorTexture(maxAniso, stateRef.current.isDark);
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.78,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.04;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const plinthGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.04, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: stateRef.current.isDark ? 0x1e222b : 0xf4f2ed,
      roughness: 0.45,
      metalness: 0.15,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = -0.02;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    const ringGeo = new THREE.RingGeometry(0.66, 0.69, 48);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xc5a059,
      metalness: 0.88,
      roughness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.002;
    scene.add(ringMesh);

    const shadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(1.7, 1.7);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    const weaveBump = createFabricWeaveBumpTexture();

    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    let currentCategory = stateRef.current.category;
    let garmentAssembly = buildProceduralGarment(currentCategory, stateRef.current.color, weaveBump);
    turntableGroup.add(garmentAssembly.root);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.25;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.update();

    const onControlStart = () => {
      stateRef.current.presetTarget = null;
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    let lastDark = stateRef.current.isDark;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);

      if (lastDark !== stateRef.current.isDark) {
        lastDark = stateRef.current.isDark;
        const targetBg = lastDark ? 0x101319 : 0xeceae3;
        (scene.background as THREE.Color).setHex(targetBg);
        (scene.fog as THREE.FogExp2).color.setHex(targetBg);
        plinthMat.color.setHex(lastDark ? 0x1e222b : 0xf4f2ed);
        const nextFloor = createBoutiqueFloorTexture(maxAniso, lastDark);
        floorMat.map = nextFloor;
        floorMat.needsUpdate = true;
        floorTex.dispose();
        floorTex = nextFloor;
      }

      if (currentCategory !== stateRef.current.category) {
        currentCategory = stateRef.current.category;
        turntableGroup.remove(garmentAssembly.root);
        garmentAssembly.dispose();
        garmentAssembly = buildProceduralGarment(currentCategory, stateRef.current.color, weaveBump);
        turntableGroup.add(garmentAssembly.root);
      }

      const targetFabric = stateRef.current.color;
      _scratchColor.set(targetFabric.hex);
      const dampFactor = 1 - Math.exp(-8 * dt);
      garmentAssembly.fabricMat.color.lerp(_scratchColor, dampFactor);
      garmentAssembly.fabricMat.roughness = THREE.MathUtils.damp(
        garmentAssembly.fabricMat.roughness,
        targetFabric.roughness,
        8,
        dt
      );
      garmentAssembly.fabricMat.sheen = THREE.MathUtils.damp(
        garmentAssembly.fabricMat.sheen,
        targetFabric.sheen,
        8,
        dt
      );

      currentExplode = THREE.MathUtils.damp(
        currentExplode,
        stateRef.current.explodeAmount,
        7,
        dt
      );
      const { basePositions } = garmentAssembly;
      garmentAssembly.leftSleeve.position.x = basePositions.leftSleeveX - currentExplode * 0.22;
      garmentAssembly.rightSleeve.position.x = basePositions.rightSleeveX + currentExplode * 0.22;
      garmentAssembly.collarGroup.position.y = basePositions.collarY + currentExplode * 0.14;
      garmentAssembly.frontAccentGroup.position.z = basePositions.frontZ + currentExplode * 0.14;

      if (stateRef.current.autoRotate) {
        turntableGroup.rotation.y += dt * 0.36;
      }

      if (stateRef.current.presetTarget) {
        const preset = CAMERA_PRESETS[stateRef.current.presetTarget];
        _scratchTargetPos.set(...preset.pos);
        _scratchTargetLook.set(...preset.target);
        camera.position.lerp(_scratchTargetPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(_scratchTargetLook, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(_scratchTargetPos) < 0.025) {
          stateRef.current.presetTarget = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) tick();
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      garmentAssembly.dispose();
      envTex.dispose();
      floorTex.dispose();
      shadowTex.dispose();
      weaveBump.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={`relative w-full overflow-hidden ${
        isFullscreen
          ? 'h-full min-h-[540px]'
          : compact
          ? 'h-[340px] sm:h-[380px] rounded-xl'
          : 'h-[440px] sm:h-[510px] lg:h-[550px] rounded-2xl'
      } border border-stone-200/90 dark:border-zinc-800 bg-[#ECEAE3] dark:bg-[#101319]`}
    >
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="3D erkaklar kiyimi studiyasi"
      />

      {/* Top-Left Spec Overlay (No backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-xl bg-white/94 dark:bg-[#161920]/94 border border-stone-200 dark:border-zinc-800 px-3.5 py-2.5 shadow-sm">
          <div className="text-[11px] font-medium text-[#1E3A8A] dark:text-[#60A5FA] whitespace-nowrap">
            3D Bichim va Rang Studiyasi
          </div>
          <div className="font-display text-sm sm:text-base font-semibold text-[#111315] dark:text-white leading-snug">
            {title || `${CATEGORY_LABELS[category]} · ${color.nameUz}`}
          </div>
          {subtitle && (
            <div className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">{subtitle}</div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              autoRotate
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white/94 dark:bg-[#161920]/94 text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>360°</span>
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/94 dark:bg-[#161920]/94 text-stone-700 dark:text-zinc-200 border border-stone-200 dark:border-zinc-700 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              aria-label={isFullscreen ? 'Kichraytirish' : "To'liq ekran"}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Yopish' : 'Kengaytirish'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[780px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-t-lg text-[11px] font-medium bg-white/95 dark:bg-[#161920]/95 text-stone-700 dark:text-zinc-300 border border-stone-200 dark:border-zinc-800 shadow-sm hover:text-[#1E3A8A] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{dockCollapsed ? 'Boshqaruvni ochish' : 'Yashirish'}</span>
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-white/95 dark:bg-[#161920]/95 border border-stone-200 dark:border-zinc-800 p-3 shadow-md flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Fabric Color Swatches */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-500 dark:text-zinc-400 whitespace-nowrap">
                  Mato rangi:
                </span>
                <div className="flex items-center gap-1.5">
                  {FABRIC_COLORS.map((c) => {
                    const active = c.id === color.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onChangeColor?.(c)}
                        disabled={!onChangeColor}
                        title={c.nameUz}
                        aria-label={c.nameUz}
                        className={`w-6 h-6 rounded-full border transition-transform ${
                          active
                            ? 'ring-2 ring-[#1E3A8A] ring-offset-2 ring-offset-white dark:ring-offset-[#161920] scale-110 border-stone-400'
                            : 'border-stone-300 dark:border-zinc-600 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectPreset(key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activePreset === key
                        ? 'bg-[#111315] text-white dark:bg-white dark:text-[#111315]'
                        : 'text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {CAMERA_PRESETS[key].labelUz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-zinc-800">
              {onChangeCategory ? (
                <div className="flex items-center gap-1 overflow-x-auto">
                  {(['kostyum', 'palto', 'kurtka', 'sviter', 'shim'] as GarmentCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onChangeCategory(cat)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        category === cat
                          ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#3B82F6]/20 dark:text-[#93C5FD]'
                          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                      }`}
                    >
                      {CATEGORY_LABELS[cat].split(' ')[0]}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-stone-500 dark:text-zinc-400">
                  Aylantiring · Yaqinlashtiring
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-zinc-300">
                <span className="whitespace-nowrap">Bichimni ajratish:</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  className="w-24 sm:w-32 h-1.5 cursor-pointer"
                />
                <span className="font-mono tabular-nums w-8 text-right text-[11px] text-stone-500">
                  {Math.round(explodeAmount * 100)}%
                </span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
