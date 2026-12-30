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

// Fine dotted/particle folding ribbons over obsidian #09090B.
// Supports Mouse Interaction (cursor glow + subtle warp), Pulse On Click (wave),
// and Intro (smooth fade/unfold on load).
const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uOpacity;
uniform float uVariant;
uniform vec3 uColor;
uniform vec3 uHighlight;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform vec2 uPulsePos;
uniform float uPulseTime;
uniform float uIntro;
uniform float uMouseEnabled;
uniform float uPulseEnabled;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 res = uResolution;
  vec2 uv = gl_FragCoord.xy / res;
  float aspect = res.x / max(res.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float t = uTime * 0.22;

  // Intro ease (sweeps open cleanly over ~1.35s)
  float introEase = 1.0 - pow(1.0 - clamp(uIntro, 0.0, 1.0), 3.0);
  float introMask = mix(1.0, smoothstep(0.0, 1.0, introEase * 1.15 - (1.0 - uv.x) * 0.25), step(uIntro, 0.999));

  // Mouse proximity glow & gentle ribbon lift
  vec2 mouseP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  float mouseDist = length(p - mouseP);
  float cursorGlow = exp(-mouseDist * mouseDist * 10.0) * uMouseActive * uMouseEnabled;
  float cursorWarp = cursorGlow * 0.045 * sign(p.y - mouseP.y);

  // Pulse On Click expanding ring wave
  vec2 pulseP = vec2((uPulsePos.x - 0.5) * aspect, uPulsePos.y - 0.5);
  float pulseDist = length(p - pulseP);
  float pulseRadius = uPulseTime * 1.05;
  float pulseRing = exp(-pow((pulseDist - pulseRadius) * 9.0, 2.0));
  float pulseFade = (1.0 - smoothstep(0.0, 1.5, uPulseTime)) * step(0.001, uPulseTime);
  float pulseWave = pulseRing * pulseFade * uPulseEnabled;

  float dotDensity = 0.0;
  float mist = 0.0;

  // Create multi-layered folding ribbon bands composed of fine stippled dots
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float freq = 1.65 + fi * 0.35;
    float phase = t * (0.55 + fi * 0.1) + fi * 1.1;

    float centerY =
      0.16 +
      0.18 * sin(p.x * freq - phase) +
      0.11 * cos(p.x * 0.9 + fi * 1.7 + t * 0.35) +
      (fi - 1.5) * 0.075 +
      cursorWarp * (1.0 - fi * 0.18);

    float ribbonWidth = 0.09 + 0.03 * sin(p.x * 2.1 + t + fi);
    float dist = abs(p.y - centerY);
    float env = exp(-pow(dist / ribbonWidth, 2.0) * 2.6);

    // Fine dotted mesh grid warped along each ribbon
    vec2 warped = vec2(p.x * 68.0, (p.y - centerY) * 145.0 + sin(p.x * 5.0 + phase) * 3.5);
    vec2 cell = floor(warped);
    vec2 f = fract(warped) - 0.5;
    float jitter = hash21(cell + fi * 17.3);
    vec2 dotPos = f + (vec2(jitter, fract(jitter * 31.7)) - 0.5) * 0.25;
    float d = length(dotPos);
    float dotMask = smoothstep(0.26, 0.06, d) * (0.45 + 0.55 * jitter);

    dotDensity += env * dotMask * (0.62 - fi * 0.07);
    mist += env * 0.14;
  }

  // Secondary faint lower-right particle fold
  float lowerY = -0.36 + 0.16 * sin(p.x * 1.9 + t * 0.5 + 1.2);
  float lowerEnv = exp(-pow((p.y - lowerY) / 0.16, 2.0) * 2.2);
  vec2 lw = vec2(p.x * 56.0, (p.y - lowerY) * 110.0);
  vec2 lf = fract(lw) - 0.5;
  float lj = hash21(floor(lw) + 91.0);
  float lowerDots = smoothstep(0.24, 0.07, length(lf)) * lj * lowerEnv * 0.35;

  // Sweep emphasis across upper-right (hero) OR symmetrical left/right edges (sides)
  float rightBias = smoothstep(-0.35, 0.72, uv.x - 0.12 + (uv.y - 0.45) * 0.35);
  float leftKeep = smoothstep(-0.15, 0.55, uv.x) * 0.75 + 0.25;
  float topEdge = smoothstep(-0.08, 0.42, uv.y) * 0.8 + 0.2;
  float heroMask = clamp(rightBias * 0.9 + leftKeep * topEdge * 0.28, 0.0, 1.0);

  float edgeDist = abs(uv.x - 0.5) * 2.0;
  float sideMask = smoothstep(0.22, 0.92, edgeDist) * (0.45 + 0.55 * smoothstep(0.0, 0.45, uv.y));
  sideMask *= (1.0 - smoothstep(0.88, 1.0, uv.y) * 0.45);
  float mask = mix(heroMask, clamp(sideMask, 0.0, 1.0), uVariant);

  vec3 bg = vec3(0.035, 0.035, 0.043); // #09090B
  float totalDot = clamp((dotDensity + lowerDots) * mask, 0.0, 1.0);
  float totalMist = clamp(mist * mask, 0.0, 1.0);

  float boost = 1.0 + cursorGlow * 1.15 + pulseWave * 2.1;
  vec3 col = bg;
  col += uColor * totalMist * uOpacity * mix(0.38, 0.22, uVariant) * introMask * introEase;
  col += mix(uColor, uHighlight, clamp(smoothstep(0.2, 0.82, totalDot) + pulseWave * 0.75 + cursorGlow * 0.3, 0.0, 1.0)) *
         totalDot * uOpacity * mix(1.15, 1.35, uVariant) * boost * introMask * introEase;

  // Soft purple glow wash for click pulse & cursor hover
  col += uHighlight * pulseWave * 0.08 * (0.35 + 0.65 * totalDot);
  col += uColor * cursorGlow * 0.05;

  // Subtle vignette so edges melt into #09090B
  float heroVig = 1.0 - smoothstep(0.65, 1.35, length(uv - vec2(0.6, 0.55)) * 1.4);
  float sideVig = 1.0 - smoothstep(0.75, 1.25, abs(uv.y - 0.52) * 1.9);
  float vig = mix(clamp(heroVig + 0.25, 0.0, 1.0), clamp(sideVig + 0.15, 0.0, 1.0), uVariant);
  col = mix(bg, col, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

const DEFAULT_COLOR = [0.55, 0.22, 0.88]; // Rich violet (#8C38E0)
const DEFAULT_HIGHLIGHT = [0.8, 0.45, 1.0]; // Luminous purple (#CC73FF)

export default function GhostFibers({
  speed = 0.8,
  opacity = 0.92,
  variant = "hero",
  color = DEFAULT_COLOR,
  highlight = DEFAULT_HIGHLIGHT,
  mouseInteraction = true,
  pulseOnClick = true,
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

    let pulseStart = -10;
    const pulsePos = [0.5, 0.5];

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
          uVariant: { value: variant === "sides" ? 1.0 : 0.0 },
          uColor: { value: color },
          uHighlight: { value: highlight },
          uMouse: { value: [0.5, 0.5] },
          uMouseActive: { value: 0 },
          uPulsePos: { value: [0.5, 0.5] },
          uPulseTime: { value: 0 },
          uIntro: { value: intro && !prefersReduced ? 0 : 1 },
          uMouseEnabled: { value: mouseInteraction ? 1 : 0 },
          uPulseEnabled: { value: pulseOnClick ? 1 : 0 },
        },
        transparent: true,
      });
      const mesh = new Mesh(gl, { geometry, program });

      const drawFrame = (now) => {
        const elapsed = (now - start) * 0.001;
        program.uniforms.uTime.value = elapsed * speed;

        currentMouse[0] += (targetMouse[0] - currentMouse[0]) * 0.08;
        currentMouse[1] += (targetMouse[1] - currentMouse[1]) * 0.08;
        currentMouseActive += (targetMouseActive - currentMouseActive) * 0.07;
        program.uniforms.uMouse.value = currentMouse;
        program.uniforms.uMouseActive.value = currentMouseActive;

        const pElapsed = (now - pulseStart) * 0.001;
        program.uniforms.uPulseTime.value =
          pElapsed > 0 && pElapsed < 1.6 ? pElapsed : 0;
        program.uniforms.uPulsePos.value = pulsePos;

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
        if (!pulseOnClick) return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pulsePos[0] = (e.clientX - rect.left) / rect.width;
        pulsePos[1] = 1 - (e.clientY - rect.top) / rect.height;
        pulseStart = performance.now();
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
        "radial-gradient(60% 50% at 78% 24%, rgba(168,85,247,0.22) 0%, transparent 70%), radial-gradient(45% 40% at 88% 82%, rgba(139,92,246,0.14) 0%, transparent 70%)";
      return undefined;
    }
  }, [
    speed,
    opacity,
    variant,
    color,
    highlight,
    mouseInteraction,
    pulseOnClick,
    intro,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#09090B] ${className}`}
    />
  );
}
