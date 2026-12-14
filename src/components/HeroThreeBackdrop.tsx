import { useEffect, useRef, useState } from "react";

/**
 * Lightweight Three.js Atmospheric Depth Background (light-threejs-backgrounds skill)
 * - Warm Senja backlight from normalized (.43, .65, -.72) + cool navy architectural fill
 * - Damped pointer parallax (3/s), capped DPR (max 1.5), offscreen & hidden-tab pause
 * - Dynamic import('three') keeps initial paint instant; static gradient fallback always renders
 * - Honors prefers-reduced-motion by rendering a single settled frame with zero animation loop
 */
export function HeroThreeBackdrop() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let rafId = 0;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !host) return;

        const width = host.clientWidth || window.innerWidth;
        const height = host.clientHeight || 720;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "low-power",
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0b0e18, 0.085);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 45);
        camera.position.set(0, 0.35, 9.2);

        // Warm Senja directional backlight (.43, .65, -.72) + cool navy fill
        const sunLight = new THREE.DirectionalLight(0xe8735f, 2.2);
        sunLight.position.set(4.3, 6.5, -7.2);
        scene.add(sunLight);

        const warmGoldRim = new THREE.PointLight(0xf7d26a, 1.4, 22);
        warmGoldRim.position.set(3.8, 3.2, 2.0);
        scene.add(warmGoldRim);

        const coolFill = new THREE.DirectionalLight(0x3a5286, 1.15);
        coolFill.position.set(-5.0, -2.0, 6.0);
        scene.add(coolFill);

        const ambient = new THREE.AmbientLight(0x182238, 1.1);
        scene.add(ambient);

        // Architectural receding translucent glass slabs (framed outside headline center)
        const slabGeo = new THREE.BoxGeometry(2.6, 4.4, 0.05);
        const slabMatDark = new THREE.MeshStandardMaterial({
          color: 0x151c2e,
          roughness: 0.35,
          metalness: 0.45,
          transparent: true,
          opacity: 0.48,
        });
        const slabMatWarm = new THREE.MeshStandardMaterial({
          color: 0x262130,
          roughness: 0.28,
          metalness: 0.55,
          transparent: true,
          opacity: 0.42,
        });

        const group = new THREE.Group();
        const placements = [
          { x: -5.4, y: 0.6, z: -2.2, ry: 0.42, mat: slabMatDark },
          { x: -3.9, y: -0.9, z: -4.4, ry: 0.28, mat: slabMatWarm },
          { x: 5.2, y: 0.8, z: -1.8, ry: -0.44, mat: slabMatWarm },
          { x: 3.8, y: -0.6, z: -4.6, ry: -0.3, mat: slabMatDark },
          { x: 0.0, y: -2.4, z: -6.2, ry: 0.0, mat: slabMatDark },
        ];

        const meshes: Array<{ mesh: import("three").Mesh; baseY: number; phase: number }> = [];
        placements.forEach((p, idx) => {
          const mesh = new THREE.Mesh(slabGeo, p.mat);
          mesh.position.set(p.x, p.y, p.z);
          mesh.rotation.y = p.ry;
          group.add(mesh);
          meshes.push({ mesh, baseY: p.y, phase: idx * 1.15 });
        });

        // Subtle architectural horizon wireframe ring
        const ringGeo = new THREE.TorusGeometry(4.8, 0.012, 8, 96);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xe8735f,
          transparent: true,
          opacity: 0.18,
        });
        const horizonRing = new THREE.Mesh(ringGeo, ringMat);
        horizonRing.rotation.x = Math.PI * 0.44;
        horizonRing.position.set(0, -1.6, -3.5);
        group.add(horizonRing);

        scene.add(group);

        // Restrained pointer parallax damped at 3/s
        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;
        let inView = true;

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          targetX = (e.clientX / window.innerWidth - 0.5) * 2;
          targetY = (e.clientY / window.innerHeight - 0.5) * 2;
        };

        const onResize = () => {
          if (!host) return;
          const w = host.clientWidth || window.innerWidth;
          const h = host.clientHeight || 720;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };

        const io = new IntersectionObserver(
          ([entry]) => {
            inView = Boolean(entry?.isIntersecting);
          },
          { threshold: 0.05 },
        );
        io.observe(host);

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });

        // Render settled initial frame immediately
        camera.lookAt(0, 0, -2.5);
        renderer.render(scene, camera);

        let lastTime = performance.now();
        const tick = (now: number) => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(tick);

          if (!inView || document.hidden || pausedRef.current) {
            lastTime = now;
            return;
          }

          // Cap at ~35fps for quiet, featherweight GPU usage (light-threejs-backgrounds)
          const dt = Math.min(0.08, (now - lastTime) / 1000);
          if (dt < 0.026) return;
          lastTime = now;

          const damp = 1 - Math.exp(-3 * dt);
          curX += (targetX - curX) * damp;
          curY += (targetY - curY) * damp;

          camera.position.x = curX * 0.55;
          camera.position.y = 0.35 - curY * 0.2;
          camera.lookAt(curX * 0.14, -curY * 0.06, -2.5);

          const t = now * 0.00035;
          for (const item of meshes) {
            item.mesh.position.y = item.baseY + Math.sin(t + item.phase) * 0.12;
          }
          horizonRing.rotation.z = t * 0.18;

          renderer.render(scene, camera);
        };

        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(tick);
        }

        cleanup = () => {
          window.cancelAnimationFrame(rafId);
          io.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("resize", onResize);
          slabGeo.dispose();
          slabMatDark.dispose();
          slabMatWarm.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      } catch {
        // Static CSS atmosphere fallback stays crisp if WebGL is unavailable
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Static matching poster atmosphere (zero empty ground, instant LCP) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_72%_6%,rgba(232,115,95,0.16),transparent_58%),radial-gradient(ellipse_65%_50%_at_20%_18%,rgba(46,67,116,0.28),transparent_62%),linear-gradient(180deg,#0B0E18_0%,#0E1322_68%,#0B0E18_100%)]" />

      {/* Three.js WebGL layer */}
      <div ref={hostRef} className="absolute inset-0 opacity-85" />

      {/* Contrast-protective directional veil behind foreground copy (light-threejs-backgrounds) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_56%_at_50%_40%,rgba(11,14,24,0.68)_0%,rgba(11,14,24,0.22)_72%,rgba(11,14,24,0.88)_100%)]" />

      {/* Quiet motion pause control for WCAG 2.2.2 Pause, Stop, Hide */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Resume background motion" : "Pause background motion"}
        className="pointer-events-auto absolute right-4 bottom-4 hidden rounded-md border border-[#F4EEE1]/12 bg-[#0B0E18]/75 px-2.5 py-1 text-[11px] font-medium text-[#8D96AE] backdrop-blur-md transition-colors hover:border-[#F4EEE1]/25 hover:text-[#F4EEE1] lg:inline-flex"
      >
        {paused ? "Resume light" : "Pause light"}
      </button>
    </div>
  );
}
