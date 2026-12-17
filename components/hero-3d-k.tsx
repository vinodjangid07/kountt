"use client";

import * as THREE from "three";
import { useLandingIntro } from "@/components/motion/primitives";
import {
  ChromeWebGLStage,
  type ChromeStageInstance,
} from "@/components/three/chrome-webgl-stage";

function sculptCapNormals(geo: THREE.ExtrudeGeometry) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  if (!pos || !norm) return;

  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    const nz = norm.getZ(i);
    if (Math.abs(nz) > 0.98) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      v.set(px * 0.24, py * 0.16, nz).normalize();
      norm.setXYZ(i, v.x, v.y, v.z);
    }
  }
  norm.needsUpdate = true;
}

function createKGeometries() {
  const stemShape = new THREE.Shape();
  stemShape.moveTo(-1.02, -1.32);
  stemShape.lineTo(-0.46, -1.32);
  stemShape.lineTo(-0.46, 1.32);
  stemShape.lineTo(-1.02, 1.32);
  stemShape.closePath();

  const wingsShape = new THREE.Shape();
  wingsShape.moveTo(-0.36, 0.14);
  wingsShape.lineTo(0.42, 1.32);
  wingsShape.lineTo(1.02, 1.32);
  wingsShape.lineTo(0.08, 0.04);
  wingsShape.lineTo(1.04, -1.32);
  wingsShape.lineTo(0.42, -1.32);
  wingsShape.lineTo(-0.18, -0.22);
  wingsShape.lineTo(-0.36, -0.44);
  wingsShape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.44,
    bevelEnabled: true,
    bevelSegments: 6,
    steps: 1,
    bevelSize: 0.068,
    bevelThickness: 0.09,
    curveSegments: 12,
  };

  const stemGeo = new THREE.ExtrudeGeometry(stemShape, extrudeSettings);
  const wingsGeo = new THREE.ExtrudeGeometry(wingsShape, extrudeSettings);

  stemGeo.translate(0, 0, -0.22);
  wingsGeo.translate(0, 0, -0.22);

  sculptCapNormals(stemGeo);
  sculptCapNormals(wingsGeo);

  return { stemGeo, wingsGeo };
}

function createChromePrismGeo() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.11, -0.28);
  shape.lineTo(0.11, -0.28);
  shape.lineTo(0.11, 0.28);
  shape.lineTo(-0.11, 0.28);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  geo.center();
  return geo;
}

function StaticFallbackK() {
  return (
    <div className="flex h-full w-full items-center justify-center lg:justify-end lg:pr-[14%]">
      <svg
        viewBox="0 0 220 260"
        className="h-52 w-auto select-none sm:h-64"
        aria-label="Kountt monogram"
      >
        <defs>
          <linearGradient id="k-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="32%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="68%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <rect x="22" y="20" width="48" height="220" rx="4" fill="url(#k-chrome)" />
        <polygon
          points="80,118 148,20 202,20 120,126 204,240 148,240 94,154 80,168"
          fill="url(#k-chrome)"
        />
      </svg>
    </div>
  );
}

function buildHeroKScene({
  scene,
  chromeMat,
  isDark,
}: {
  scene: THREE.Scene;
  chromeMat: THREE.MeshStandardMaterial;
  isDark: boolean;
}): ChromeStageInstance {
  const { stemGeo, wingsGeo } = createKGeometries();
  const prismGeo = createChromePrismGeo();
  const outerRingGeo = new THREE.TorusGeometry(1.94, 0.006, 12, 140);
  const innerRingGeo = new THREE.TorusGeometry(1.66, 0.0045, 12, 120);

  const outerRingMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x60a5fa : 0x2563eb,
    transparent: true,
    opacity: isDark ? 0.34 : 0.24,
  });

  const innerRingMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0xe4e4e7 : 0x64748b,
    transparent: true,
    opacity: isDark ? 0.22 : 0.18,
  });

  const heroStage = new THREE.Group();
  const kGroup = new THREE.Group();
  kGroup.add(new THREE.Mesh(stemGeo, chromeMat), new THREE.Mesh(wingsGeo, chromeMat));
  heroStage.add(kGroup);

  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.set(Math.PI * 0.36, -Math.PI * 0.18, 0);
  heroStage.add(outerRing);

  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.set(-Math.PI * 0.28, Math.PI * 0.24, 0.2);
  heroStage.add(innerRing);

  const satellites = [
    {
      mesh: new THREE.Mesh(prismGeo, chromeMat),
      basePos: [-2.1, 1.35, -1.1] as const,
      speed: 0.85,
      phase: 0.4,
      scale: 0.72,
    },
    {
      mesh: new THREE.Mesh(prismGeo, chromeMat),
      basePos: [2.25, 0.95, 0.65] as const,
      speed: 1.05,
      phase: 2.1,
      scale: 0.56,
    },
    {
      mesh: new THREE.Mesh(prismGeo, chromeMat),
      basePos: [1.75, -1.45, -0.8] as const,
      speed: 0.7,
      phase: 4.0,
      scale: 0.84,
    },
  ];

  for (const sat of satellites) {
    sat.mesh.position.set(sat.basePos[0], sat.basePos[1], sat.basePos[2]);
    sat.mesh.scale.setScalar(sat.scale);
    heroStage.add(sat.mesh);
  }

  scene.add(heroStage);

  let stageBaseX = 0;
  let stageBaseY = 0;

  return {
    updateLayout(aspect, _width, tanHalfV) {
      if (window.innerWidth >= 1024) {
        const radius = 2.68;
        const fitV = radius / tanHalfV;
        const fitH = radius / (tanHalfV * aspect);
        stageBaseX = aspect * 0.82;
        stageBaseY = 0.18;
        return { cameraZ: Math.max(fitV, fitH) * 1.12 };
      }

      const radius = 2.15;
      const fitV = radius / tanHalfV;
      const fitH = radius / (tanHalfV * aspect);
      stageBaseX = 0;
      stageBaseY = 0;
      return { cameraZ: Math.max(fitV, fitH) * 1.03 };
    },
    onFrame({
      elapsed,
      pointerX,
      pointerY,
      rotOffsetX,
      rotOffsetY,
      entranceScale,
      scrollRatio,
    }) {
      const targetPosX = stageBaseX + pointerX * 0.08;
      const targetPosY =
        stageBaseY + Math.sin(elapsed * 1.05) * 0.08 - scrollRatio * 0.3;
      const ambientSweepY = Math.sin(elapsed * 0.48) * 0.2;
      const targetRotX = rotOffsetX - pointerY * 0.22 + scrollRatio * 0.18;
      const targetRotY =
        rotOffsetY + ambientSweepY + pointerX * 0.34 + scrollRatio * 0.45;

      heroStage.scale.setScalar(entranceScale);
      heroStage.position.x += (targetPosX - heroStage.position.x) * 0.06;
      heroStage.position.y += (targetPosY - heroStage.position.y) * 0.08;
      kGroup.rotation.x += (targetRotX - kGroup.rotation.x) * 0.08;
      kGroup.rotation.y += (targetRotY - kGroup.rotation.y) * 0.08;

      outerRing.rotation.z = elapsed * 0.14;
      outerRing.rotation.y = -Math.PI * 0.18 - kGroup.rotation.y * 0.22;
      innerRing.rotation.z = -elapsed * 0.18;
      innerRing.rotation.x = -Math.PI * 0.28 + kGroup.rotation.x * 0.24;

      for (const sat of satellites) {
        const t = elapsed * sat.speed + sat.phase;
        sat.mesh.position.y = sat.basePos[1] + Math.sin(t) * 0.14;
        sat.mesh.position.x =
          sat.basePos[0] +
          Math.cos(t * 0.7) * 0.09 +
          pointerX * (sat.basePos[2] * 0.08);
        sat.mesh.rotation.x = t * 0.45;
        sat.mesh.rotation.y = t * 0.6;
      }
    },
    onThemeChange(dark) {
      outerRingMat.color.setHex(dark ? 0x60a5fa : 0x2563eb);
      outerRingMat.opacity = dark ? 0.34 : 0.24;
      innerRingMat.color.setHex(dark ? 0xe4e4e7 : 0x64748b);
      innerRingMat.opacity = dark ? 0.22 : 0.18;
    },
    dispose() {
      stemGeo.dispose();
      wingsGeo.dispose();
      prismGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingMat.dispose();
    },
  };
}

export function Hero3DK() {
  const { heroReady, markWebglReady } = useLandingIntro();

  return (
    <ChromeWebGLStage
      buildScene={buildHeroKScene}
      fallback={<StaticFallbackK />}
      ariaLabel="Interactive 3D Kountt K emblem"
      fov={32}
      initialRotOffsetX={0.05}
      initialRotOffsetY={-0.28}
      clickSpinRadians={Math.PI * 2}
      watchScroll
      paused={!heroReady}
      onFirstRender={markWebglReady}
    />
  );
}
