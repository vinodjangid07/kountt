"use client";

import * as THREE from "three";
import { ChromeWebGLStage, type ChromeStageInstance } from "@/components/three/chrome-webgl-stage";

function StaticVaultFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 240 240" className="h-56 w-56" aria-hidden="true">
        <defs>
          <linearGradient id="vault-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        <circle
          cx="120"
          cy="120"
          r="84"
          fill="none"
          stroke="url(#vault-chrome)"
          strokeWidth="6"
        />
        <circle
          cx="120"
          cy="120"
          r="56"
          fill="none"
          className="stroke-brand"
          strokeWidth="3"
          strokeDasharray="240 90"
        />
        <polygon points="120,86 150,120 120,154 90,120" fill="url(#vault-chrome)" />
      </svg>
    </div>
  );
}

function buildLoginVaultScene({
  scene,
  chromeMat,
  isDark,
}: {
  scene: THREE.Scene;
  chromeMat: THREE.MeshStandardMaterial;
  isDark: boolean;
}): ChromeStageInstance {
  const cobaltGuideMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x60a5fa : 0x2563eb,
    transparent: true,
    opacity: isDark ? 0.42 : 0.32,
  });

  const vaultGroup = new THREE.Group();
  const ring1Geo = new THREE.TorusGeometry(1.52, 0.085, 28, 128);
  const ring2Geo = new THREE.TorusGeometry(1.16, 0.072, 24, 112);
  const ring3Geo = new THREE.TorusGeometry(0.8, 0.058, 22, 96);
  const guideGeo = new THREE.TorusGeometry(1.88, 0.006, 12, 128);
  const coreGeo = new THREE.OctahedronGeometry(0.42, 0);

  const ring1 = new THREE.Mesh(ring1Geo, chromeMat);
  const ring2 = new THREE.Mesh(ring2Geo, chromeMat);
  const ring3 = new THREE.Mesh(ring3Geo, chromeMat);
  const guideRing = new THREE.Mesh(guideGeo, cobaltGuideMat);
  const core = new THREE.Mesh(coreGeo, chromeMat);

  ring1.rotation.set(0.45, 0.25, 0);
  ring2.rotation.set(-0.55, 0.45, 0.3);
  ring3.rotation.set(0.2, -0.65, -0.2);
  guideRing.rotation.set(Math.PI * 0.38, -Math.PI * 0.16, 0);

  vaultGroup.add(ring1, ring2, ring3, guideRing, core);
  vaultGroup.position.y = 0.28;
  scene.add(vaultGroup);

  return {
    updateLayout(aspect, _width, tanHalfV) {
      const BOUNDING_RADIUS = 2.45;
      const fitV = BOUNDING_RADIUS / tanHalfV;
      const fitH = BOUNDING_RADIUS / (tanHalfV * aspect);
      return { cameraZ: Math.max(fitV, fitH) * 1.12 };
    },
    onFrame({
      elapsed,
      pointerX,
      pointerY,
      rotOffsetX,
      rotOffsetY,
      entranceScale,
    }) {
      vaultGroup.scale.setScalar(entranceScale);
      const targetX = rotOffsetX - pointerY * 0.25;
      const targetY = rotOffsetY + pointerX * 0.35;
      vaultGroup.rotation.x += (targetX - vaultGroup.rotation.x) * 0.07;
      vaultGroup.rotation.y += (targetY - vaultGroup.rotation.y) * 0.07;

      ring1.rotation.x = 0.45 + elapsed * 0.28;
      ring1.rotation.y = 0.25 + elapsed * 0.18;

      ring2.rotation.x = -0.55 - elapsed * 0.22;
      ring2.rotation.z = 0.3 + elapsed * 0.32;

      ring3.rotation.y = -0.65 + elapsed * 0.36;
      ring3.rotation.z = -0.2 - elapsed * 0.24;

      core.rotation.y = elapsed * 0.45;
      core.rotation.x = elapsed * 0.25;
      guideRing.rotation.z = elapsed * 0.12;
    },
    onThemeChange(dark) {
      cobaltGuideMat.color.setHex(dark ? 0x60a5fa : 0x2563eb);
      cobaltGuideMat.opacity = dark ? 0.42 : 0.32;
    },
    dispose() {
      ring1Geo.dispose();
      ring2Geo.dispose();
      ring3Geo.dispose();
      guideGeo.dispose();
      coreGeo.dispose();
      cobaltGuideMat.dispose();
    },
  };
}

export function LoginChromeStage() {
  return (
    <ChromeWebGLStage
      buildScene={buildLoginVaultScene}
      fallback={<StaticVaultFallback />}
      ariaLabel="Interactive 3D Kountt chromium seal"
      fov={34}
      initialRotOffsetX={0.1}
      initialRotOffsetY={-0.2}
      clickSpinRadians={Math.PI * 1.5}
    />
  );
}
