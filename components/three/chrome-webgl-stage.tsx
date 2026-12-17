"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion } from "motion/react";
import { KOUNTT_EASE } from "@/components/motion/primitives";
import { buildChromiumHdrEnv } from "@/lib/three-chrome";

export interface ChromeStageFrame {
  elapsed: number;
  pointerX: number;
  pointerY: number;
  rotOffsetX: number;
  rotOffsetY: number;
  entranceScale: number;
  scrollRatio: number;
}

export interface ChromeStageInstance {
  updateLayout: (
    aspect: number,
    width: number,
    tanHalfV: number
  ) => {
    cameraZ: number;
  };
  onFrame: (frame: ChromeStageFrame) => void;
  onThemeChange?: (isDark: boolean) => void;
  dispose: () => void;
}

export function ChromeWebGLStage({
  buildScene,
  fallback,
  ariaLabel,
  fov = 34,
  initialRotOffsetX = 0.05,
  initialRotOffsetY = -0.25,
  clickSpinRadians = Math.PI * 1.5,
  watchScroll = false,
  paused = false,
  onFirstRender,
  className = "",
}: {
  buildScene: (ctx: {
    scene: THREE.Scene;
    chromeMat: THREE.MeshStandardMaterial;
    isDark: boolean;
  }) => ChromeStageInstance;
  fallback: React.ReactNode;
  ariaLabel: string;
  fov?: number;
  initialRotOffsetX?: number;
  initialRotOffsetY?: number;
  clickSpinRadians?: number;
  watchScroll?: boolean;
  paused?: boolean;
  onFirstRender?: () => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const buildSceneRef = useRef(buildScene);
  const onFirstRenderRef = useRef(onFirstRender);
  const pausedRef = useRef(paused);

  useEffect(() => {
    buildSceneRef.current = buildScene;
    onFirstRenderRef.current = onFirstRender;
    pausedRef.current = paused;
  }, [buildScene, onFirstRender, paused]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => {
        setUseFallback(true);
        onFirstRenderRef.current?.();
      });
      return () => cancelAnimationFrame(id);
    }

    let cancelled = false;
    let cleanupWebGL: (() => void) | null = null;

    // defer webgl init past initial paint frame
    const bootFrameId = requestAnimationFrame(() => {
      if (cancelled) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        setUseFallback(true);
        onFirstRenderRef.current?.();
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      const envRT = buildChromiumHdrEnv(renderer);
      scene.environment = envRT.texture;

      const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);

      const specKeyLight = new THREE.DirectionalLight(0xffffff, 1.8);
      specKeyLight.position.set(5, 6, 7);
      scene.add(specKeyLight);

      const specRimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
      specRimLight.position.set(-5, -3, -4);
      scene.add(specRimLight);

      const isDarkTheme = () =>
        document.documentElement.classList.contains("dark");

      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 1.0,
        roughness: 0.032,
        envMapIntensity: isDarkTheme() ? 1.24 : 1.08,
      });

      const stage = buildSceneRef.current({
        scene,
        chromeMat,
        isDark: isDarkTheme(),
      });

      const syncThemeColors = () => {
        const dark = isDarkTheme();
        chromeMat.envMapIntensity = dark ? 1.24 : 1.08;
        stage.onThemeChange?.(dark);
      };

      const themeObserver = new MutationObserver(syncThemeColors);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      const updateSize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width === 0 || height === 0) return;

        const aspect = width / height;
        camera.aspect = aspect;
        const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

        const { cameraZ } = stage.updateLayout(aspect, width, tanHalfV);
        camera.position.z = cameraZ;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      updateSize();

      const resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);

      let pointerX = 0;
      let pointerY = 0;
      let isDragging = false;
      let dragDistance = 0;
      let lastClientX = 0;
      let lastClientY = 0;
      let rotOffsetX = initialRotOffsetX;
      let rotOffsetY = initialRotOffsetY;
      let velX = 0;
      let velY = 0;
      let spinImpulse = 0;
      let entranceScale = 0.9;
      let motionTime = 0;

      const onWindowPointerMove = (e: PointerEvent) => {
        pointerX = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
        pointerY = THREE.MathUtils.clamp(-((e.clientY / window.innerHeight) * 2 - 1), -1, 1);
      };

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        dragDistance = 0;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isDragging) return;
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        dragDistance += Math.abs(dx) + Math.abs(dy);

        velY = dx * 0.01;
        velX = dy * 0.008;
        rotOffsetY += velY;
        rotOffsetX = THREE.MathUtils.clamp(rotOffsetX + velX, -0.85, 0.85);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!isDragging) return;
        isDragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
        if (dragDistance < 6) {
          spinImpulse += clickSpinRadians;
        }
      };

      window.addEventListener("pointermove", onWindowPointerMove);
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);

      let visible = true;
      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
        },
        { threshold: 0.02 }
      );
      visibilityObserver.observe(container);

      let rafId = 0;
      let signaled = false;
      const timer = new THREE.Timer();
      timer.connect(document);

      const animate = (timestamp?: number) => {
        rafId = requestAnimationFrame(animate);
        if (!visible || document.hidden) return;

        timer.update(timestamp);
        const delta = Math.min(timer.getDelta(), 0.05);

        if (!pausedRef.current) {
          motionTime += delta;

          if (!isDragging) {
            rotOffsetY += velY;
            rotOffsetX = THREE.MathUtils.clamp(rotOffsetX + velX, -0.85, 0.85);
            velX *= 0.93;
            velY *= 0.93;
          }

          if (spinImpulse > 0.001) {
            const step = spinImpulse * 0.085;
            rotOffsetY += step;
            spinImpulse -= step;
          }

          entranceScale += (1 - entranceScale) * 0.07;
        }

        const scrollRatio = watchScroll
          ? Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1)
          : 0;

        stage.onFrame({
          elapsed: motionTime,
          pointerX: pausedRef.current ? 0 : pointerX,
          pointerY: pausedRef.current ? 0 : pointerY,
          rotOffsetX,
          rotOffsetY,
          entranceScale,
          scrollRatio,
        });

        renderer.render(scene, camera);

        if (!signaled) {
          signaled = true;
          setCanvasReady(true);
          onFirstRenderRef.current?.();
        }
      };

      animate();

      cleanupWebGL = () => {
        cancelAnimationFrame(rafId);
        timer.dispose();
        themeObserver.disconnect();
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        window.removeEventListener("pointermove", onWindowPointerMove);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        stage.dispose();
        chromeMat.dispose();
        envRT.dispose();
        renderer.dispose();
      };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(bootFrameId);
      cleanupWebGL?.();
    };
  }, [fov, initialRotOffsetX, initialRotOffsetY, clickSpinRadians, watchScroll]);

  return (
    <div ref={containerRef} className={`relative h-full w-full select-none ${className}`}>
      {useFallback ? (
        fallback
      ) : (
        <motion.canvas
          ref={canvasRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: canvasReady && !paused ? 1 : 0 }}
          transition={{ duration: 0.45, ease: KOUNTT_EASE }}
          className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
          aria-label={ariaLabel}
        />
      )}
    </div>
  );
}
