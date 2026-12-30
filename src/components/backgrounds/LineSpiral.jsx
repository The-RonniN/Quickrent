import { useEffect, useRef } from "react";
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

// Glowing lines spiraling down a 3D tunnel over obsidian #09090B.
// Supports Mouse Interaction (cursor glow + subtle tilt), Click Burst (shockwave),
// and Intro (smooth fade/unfold on load).
const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uOpacity;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform vec2 uBurstPos;
uniform float uBurstTime;
uniform float uIntro;
uniform float uMouseEnabled;
uniform float uBurstEnabled;

#define TWO_PI 6.28318530718

void main() {
  vec2 res = uResolution;
  vec2 uv = gl_FragCoord.xy / res;
  float aspect = res.x / max(res.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Subtle spiral center shift toward cursor when Mouse Interaction is enabled
  vec2 mouseP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  vec2 centerShift = mouseP * 0.08 * uMouseActive * uMouseEnabled;
  vec2 q = p - centerShift;

  float r = length(q);
  float angle = atan(q.y, q.x);

  // Intro unfold radius (expands from center smoothly over ~1.4s)
  float introEase = 1.0 - pow(1.0 - clamp(uIntro, 0.0, 1.0), 3.0);
  float introReveal = 1.0 - smoothstep(introEase * 1.45 - 0.25, introEase * 1.45 + 0.05, r);

  float logR = log(max(r, 0.001));
  float t = uTime * 0.55;

  vec3 bg = vec3(0.035, 0.035, 0.043); // #09090B
  vec3 cWhite = vec3(0.96, 0.98, 1.0);
  vec3 cSoftBlue = vec3(0.56, 0.76, 1.0);
  vec3 cDeepBlue = vec3(0.22, 0.48, 0.98);

  // Cursor proximity glow
  float mouseDist = length(p - mouseP);
  float cursorGlow = exp(-mouseDist * mouseDist * 11.0) * uMouseActive * uMouseEnabled;

  // Click Burst expanding ring wave
  vec2 burstP = vec2((uBurstPos.x - 0.5) * aspect, uBurstPos.y - 0.5);
  float burstDist = length(p - burstP);
  float burstRadius = uBurstTime * 1.15;
  float burstRing = exp(-pow((burstDist - burstRadius) * 8.5, 2.0));
  float burstFade = (1.0 - smoothstep(0.0, 1.6, uBurstTime)) * step(0.001, uBurstTime);
  float burstWave = burstRing * burstFade * uBurstEnabled;

  vec3 accum = vec3(0.0);

  // 3 depth layers, 5 clockwise spiral arms each
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float arms = 5.0;
    float twist = 2.6 + fl * 0.55;
    float speed = 0.75 + fl * 0.22;
    float phaseOffset = fl * 0.95;

    float spiralCoord = angle + logR * twist + t * speed + phaseOffset;
    float cell = spiralCoord * (arms / TWO_PI);
    float distToLine = abs(fract(cell) - 0.5) * (TWO_PI / arms);

    float pxWidth = distToLine * max(r, 0.08);
    float core = smoothstep(0.0055 - fl * 0.001, 0.0008, pxWidth);
    float glow = exp(-pxWidth * (88.0 + fl * 26.0));

    float pulse = 0.55 + 0.45 * sin(logR * 3.8 + angle * 2.0 - t * 1.4 + fl * 2.1);
    float centerFade = smoothstep(0.06, 0.28 + fl * 0.05, r);
    float outerFade = 1.0 - smoothstep(0.68, 1.25, r);
    float layerAlpha = (1.0 - fl * 0.24) * centerFade * outerFade;

    float boost = 1.0 + cursorGlow * 1.45 + burstWave * 2.4;
    vec3 lineCol = mix(cDeepBlue, cSoftBlue, smoothstep(0.3, 0.8, pulse));
    lineCol = mix(lineCol, cWhite, clamp(smoothstep(0.75, 1.0, pulse) * (0.85 - fl * 0.25) + burstWave * 0.9 + cursorGlow * 0.45, 0.0, 1.0));

    accum += lineCol * (core * 1.05 + glow * 0.34) * layerAlpha * (0.55 + 0.45 * pulse) * boost;
  }

  // Soft bloom wash for Click Burst ring and cursor hover
  accum += cSoftBlue * burstWave * 0.14;
  accum += cDeepBlue * cursorGlow * 0.06;

  // Extra dark breathing pocket behind centered headline
  float textPocket = smoothstep(0.10, 0.42, length(p * vec2(0.85, 1.2)));
  float pocketMix = mix(0.45 + 0.55 * textPocket, 1.0, clamp(burstWave * 0.6, 0.0, 1.0));
  vec3 col = bg + accum * uOpacity * pocketMix * introReveal * introEase;

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function LineSpiral({
  speed = 0.85,
  opacity = 0.95,
  mouseInteraction = true,
  clickBurst = true,
  intro = true,
  className = "",
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const host = container.parentElement || container;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    let rafId = null;
    let gl;
    let isVisible = true;
    let isTabActive = !document.hidden;
    const start = performance.now();

    const targetMouse = [0.5, 0.5];
    const currentMouse = [0.5, 0.5];
    let targetMouseActive = 0;
    let currentMouseActive = 0;

    let burstStart = -10;
    const burstPos = [0.5, 0.5];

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
        fragment: FRAG,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: [1, 1] },
          uOpacity: { value: opacity },
          uMouse: { value: [0.5, 0.5] },
          uMouseActive: { value: 0 },
          uBurstPos: { value: [0.5, 0.5] },
          uBurstTime: { value: 0 },
          uIntro: { value: intro && !prefersReduced ? 0 : 1 },
          uMouseEnabled: { value: mouseInteraction ? 1 : 0 },
          uBurstEnabled: { value: clickBurst ? 1 : 0 },
        },
        transparent: true,
      });
      const mesh = new Mesh(gl, { geometry, program });

      const drawFrame = (now) => {
        const elapsed = (now - start) * 0.001;
        program.uniforms.uTime.value = elapsed * speed;

        // Smooth mouse easing
        currentMouse[0] += (targetMouse[0] - currentMouse[0]) * 0.08;
        currentMouse[1] += (targetMouse[1] - currentMouse[1]) * 0.08;
        currentMouseActive += (targetMouseActive - currentMouseActive) * 0.07;
        program.uniforms.uMouse.value = currentMouse;
        program.uniforms.uMouseActive.value = currentMouseActive;

        // Click burst elapsed time
        const bElapsed = (now - burstStart) * 0.001;
        program.uniforms.uBurstTime.value = bElapsed > 0 && bElapsed < 1.8 ? bElapsed : 0;
        program.uniforms.uBurstPos.value = burstPos;

        // Intro animation progress (0 -> 1 over 1.35s)
        program.uniforms.uIntro.value =
          intro && !prefersReduced ? Math.min(elapsed / 1.35, 1) : 1;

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

      const onPointerMove = (e) => {
        if (!mouseInteraction) return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        targetMouse[0] = (e.clientX - rect.left) / rect.width;
        targetMouse[1] = 1 - (e.clientY - rect.top) / rect.height;
        targetMouseActive = 1;
      };

      const onPointerLeave = () => {
        targetMouseActive = 0;
      };

      const onPointerDown = (e) => {
        if (!clickBurst) return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        burstPos[0] = (e.clientX - rect.left) / rect.width;
        burstPos[1] = 1 - (e.clientY - rect.top) / rect.height;
        burstStart = performance.now();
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
        { threshold: 0.01 },
      );
      io.observe(container);

      const onVisibility = () => {
        isTabActive = !document.hidden;
        if (isTabActive) startLoop();
        else stopLoop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      host.addEventListener("pointerdown", onPointerDown, { passive: true });

      startLoop();

      return () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        host.removeEventListener("pointerdown", onPointerDown);
        if (gl?.canvas?.parentNode === container) {
          container.removeChild(gl.canvas);
        }
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      };
    } catch {
      container.style.backgroundImage =
        "radial-gradient(50% 50% at 50% 50%, transparent 18%, rgba(59,130,246,0.16) 58%, transparent 88%)";
      return undefined;
    }
  }, [speed, opacity, mouseInteraction, clickBurst, intro]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#09090B] ${className}`}
    />
  );
}
