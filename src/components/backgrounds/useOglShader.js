import { useEffect, useRef, useState } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const VERT = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export default function useOglShader(fragmentShader, uniforms = {}, speed = 1) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    let rafId = null;
    let gl;
    let isVisible = true;
    let isTabActive = !document.hidden;
    const start = performance.now();

    try {
      renderer = new Renderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
        dpr: Math.min(window.devicePixelRatio || 1, 1.25),
      });
      gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.canvas.style.width = "100%";
      gl.canvas.style.height = "100%";
      gl.canvas.style.display = "block";
      container.appendChild(gl.canvas);

      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex: VERT,
        fragment: fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: [1, 1] },
          ...uniforms,
        },
        transparent: true,
      });
      const mesh = new Mesh(gl, { geometry, program });

      const drawFrame = (now) => {
        program.uniforms.uTime.value = (now - start) * 0.001 * speed;
        renderer.render({ scene: mesh });
      };

      const startLoop = () => {
        if (prefersReduced || rafId !== null || !isVisible || !isTabActive) {
          return;
        }
        const tick = (now) => {
          drawFrame(now);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      };

      const stopLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const resize = () => {
        const w = Math.max(container.clientWidth, 1);
        const h = Math.max(container.clientHeight, 1);
        renderer.setSize(w, h);
        program.uniforms.uResolution.value = [w, h];
        drawFrame(performance.now());
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);

      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(container);

      const onVisibility = () => {
        isTabActive = !document.hidden;
        if (isTabActive) startLoop();
        else stopLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      startLoop();

      return () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        if (gl?.canvas?.parentNode === container) {
          container.removeChild(gl.canvas);
        }
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      };
    } catch {
      setFallback(true);
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragmentShader, speed]);

  return { containerRef, fallback };
}
