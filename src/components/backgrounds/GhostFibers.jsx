import useOglShader from "./useOglShader";

// Fine dotted/particle folding ribbons over obsidian #09090B.
// Visual reference: smoky silver-violet particle mesh sweeping across upper-right
// and fading naturally behind left-aligned headline and search bar.
const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uOpacity;
uniform vec3 uColor;
uniform vec3 uHighlight;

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
      (fi - 1.5) * 0.075;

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

  // Sweep emphasis across upper-right and fade naturally behind left text
  float rightBias = smoothstep(-0.35, 0.72, uv.x - 0.12 + (uv.y - 0.45) * 0.35);
  float leftKeep = smoothstep(-0.15, 0.55, uv.x) * 0.75 + 0.25;
  float topEdge = smoothstep(-0.08, 0.42, uv.y) * 0.8 + 0.2;
  float mask = clamp(rightBias * 0.9 + leftKeep * topEdge * 0.28, 0.0, 1.0);

  vec3 bg = vec3(0.035, 0.035, 0.043); // #09090B
  float totalDot = clamp((dotDensity + lowerDots) * mask, 0.0, 1.0);
  float totalMist = clamp(mist * mask, 0.0, 1.0);

  vec3 col = bg;
  col += uColor * totalMist * uOpacity * 0.55;
  col += mix(uColor, uHighlight, smoothstep(0.25, 0.85, totalDot)) * totalDot * uOpacity;

  // Subtle vignette so edges melt into #09090B
  float vignette = 1.0 - smoothstep(0.65, 1.35, length(uv - vec2(0.6, 0.55)) * 1.4);
  col = mix(bg, col, clamp(vignette + 0.25, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function GhostFibers({
  speed = 1,
  opacity = 0.85,
  color = [0.58, 0.54, 0.68],
  highlight = [0.92, 0.91, 0.96],
  className = "",
}) {
  const { containerRef, fallback } = useOglShader(
    FRAG,
    {
      uOpacity: { value: opacity },
      uColor: { value: color },
      uHighlight: { value: highlight },
    },
    speed,
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#09090B] ${className}`}
      style={
        fallback
          ? {
              backgroundImage:
                "radial-gradient(60% 50% at 78% 24%, rgba(228,228,231,0.12) 0%, transparent 70%), radial-gradient(45% 40% at 88% 82%, rgba(161,161,170,0.08) 0%, transparent 70%)",
            }
          : undefined
      }
    />
  );
}
