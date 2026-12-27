import useOglShader from "./useOglShader";

const FRAG = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform float uOpacity;
uniform vec3 uColor;
uniform vec3 uHighlight;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
  // Shift tunnel center slightly right so headline stays easy to read
  uv.x -= 0.22;

  float r = length(uv) + 0.001;
  float a = atan(uv.y, uv.x);
  float t = uTime * 0.65;

  float depth = 1.0 / (r + 0.16);
  float rings = sin(depth * 2.6 - t * 2.4);
  float rays = cos(a * 12.0 + sin(t * 0.35) * 1.2);

  float glow = smoothstep(-0.15, 0.95, rings) * (0.5 + 0.5 * smoothstep(-0.2, 1.0, rays));
  float centerFade = smoothstep(0.03, 0.22, r);
  float outerFade = 1.0 - smoothstep(0.45, 1.25, r);

  vec3 bg = vec3(0.035, 0.035, 0.043); // #09090B
  vec3 tint = mix(uColor, uHighlight, smoothstep(0.35, 0.95, glow));
  vec3 col = bg + tint * glow * centerFade * outerFade * uOpacity * 0.55;

  // Keep left side darker behind headline and search bar
  float leftMask = smoothstep(-0.65, 0.25, uv.x);
  col = mix(bg, col, clamp(leftMask + 0.22, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function LightTunnel({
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
                "radial-gradient(50% 50% at 72% 50%, rgba(228,228,231,0.14) 0%, transparent 70%)",
            }
          : undefined
      }
    />
  );
}
