import { useEffect, useRef } from 'react';

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Fluid "Silk" Prism Light Leak shader inspired by 21st.dev/@moonshot
// Palette: #FB7185 (rose), #F97316 (orange), #FBBF24 (amber), #C084FC (violet)
// drifting inward from the edges of a deep dark frame with silky refraction & overlap bloom.
const FRAGMENT_SHADER_SOURCE = `
  precision highp float;

  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_resolution;

  // Smooth hash & value noise for organic silk folds and fine film grain
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Fluid silk ribbon fold field
  float silkWave(vec2 uv, float t, float freq, float phase) {
    vec2 p = uv;
    float n1 = fbm(p * 1.45 + vec2(t * 0.14, -t * 0.09));
    float n2 = fbm(p * 2.15 - vec2(t * 0.11, t * 0.13) + n1 * 1.15);
    float fold = sin(p.x * freq + p.y * (freq * 0.72) + n2 * 4.2 + t * 0.55 + phase);
    return 0.5 + 0.5 * fold;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = u_time * 0.52;

    // Palette matching 21st.dev Prism Light Leak (#FB7185, #F97316, #FBBF24, #C084FC)
    vec3 colRose   = vec3(0.984, 0.443, 0.522); // #FB7185
    vec3 colOrange = vec3(0.976, 0.451, 0.086); // #F97316
    vec3 colAmber  = vec3(0.984, 0.749, 0.141); // #FBBF24
    vec3 colViolet = vec3(0.753, 0.518, 0.988); // #C084FC

    // Deep dark cinema frame base (tinted slightly midnight navy for SpotToStudy harmony)
    vec3 baseDark = vec3(0.039, 0.055, 0.102);

    // Subtle fluid domain warp so light leaks drape like liquid silk
    vec2 warp = vec2(
      fbm(p * 1.3 + vec2(t * 0.16, 0.4)),
      fbm(p * 1.3 + vec2(-0.5, t * 0.14))
    ) - 0.5;
    vec2 wp = p + warp * 0.34;

    // 4 edge-drifting prismatic light leak emitters
    vec2 cRose = vec2(
      -0.62 * aspect * 0.65 + sin(t * 0.43) * 0.24,
      0.46 + cos(t * 0.37) * 0.18
    );
    vec2 cOrange = vec2(
      0.66 * aspect * 0.65 + cos(t * 0.39 + 1.1) * 0.22,
      0.32 + sin(t * 0.47) * 0.24
    );
    vec2 cAmber = vec2(
      0.48 * aspect * 0.62 + sin(t * 0.31 + 2.4) * 0.28,
      -0.48 + cos(t * 0.41) * 0.16
    );
    vec2 cViolet = vec2(
      -0.58 * aspect * 0.65 + cos(t * 0.35 + 4.0) * 0.26,
      -0.42 + sin(t * 0.44 + 0.8) * 0.20
    );

    // Elongated elliptical light leak shapes with silk curtain modulation
    float silkA = silkWave(wp, t, 2.8, 0.0);
    float silkB = silkWave(wp * 1.12 + vec2(0.4, -0.3), t * 0.88, 3.2, 1.9);

    float dRose   = length((wp - cRose) * vec2(0.85, 1.25));
    float dOrange = length((wp - cOrange) * vec2(0.92, 1.15));
    float dAmber  = length((wp - cAmber) * vec2(0.82, 1.30));
    float dViolet = length((wp - cViolet) * vec2(0.88, 1.18));

    float mRose   = exp(-dRose * dRose * 1.95) * (0.62 + 0.52 * silkA);
    float mOrange = exp(-dOrange * dOrange * 2.10) * (0.58 + 0.54 * silkB);
    float mAmber  = exp(-dAmber * dAmber * 2.35) * (0.55 + 0.55 * silkA);
    float mViolet = exp(-dViolet * dViolet * 1.90) * (0.62 + 0.50 * silkB);

    // Chromatic prism edge dispersion rays sweeping gently across the frame
    float prismRay1 = exp(-pow((wp.x * 0.55 + wp.y * 0.85 - sin(t * 0.33) * 0.28), 2.0) * 5.2);
    float prismRay2 = exp(-pow((wp.x * 0.72 - wp.y * 0.62 + cos(t * 0.29) * 0.32), 2.0) * 6.0);

    vec3 leaks = vec3(0.0);
    leaks += colRose * (mRose * 0.78 + prismRay1 * 0.14 * silkA);
    leaks += colOrange * (mOrange * 0.72 + prismRay1 * 0.12 * silkB);
    leaks += colAmber * (mAmber * 0.64 + prismRay2 * 0.13 * silkA);
    leaks += colViolet * (mViolet * 0.76 + prismRay2 * 0.16 * silkB);

    // Additive overlap bloom where leaks intersect
    float overlap = (mRose * mOrange) + (mOrange * mAmber) + (mRose * mViolet) + (mViolet * mAmber);
    vec3 bloom = mix(colAmber, vec3(1.0, 0.92, 0.86), 0.45) * smoothstep(0.02, 0.45, overlap) * 0.42;

    // Edge-inward film leak emphasis (keeps the center calmer for crisp reading)
    float edgeBoost = smoothstep(0.05, 0.95, length(p));
    vec3 color = baseDark + leaks * (0.68 + 0.38 * edgeBoost) + bloom;

    // Gentle cinematic film tone-map (Reinhard soft shoulder so highlights stay lush, never clipped)
    color = color / (vec3(1.0) + color * 0.42);

    // Subtle dark vignette at far corners to anchor depth
    float vig = 1.0 - smoothstep(0.65, 1.55, length(p));
    color *= mix(0.76, 1.0, vig);

    // Fine optical film grain
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.024;
    color += grain;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function PrismLightLeakBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) return;

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fragmentShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      FRAGMENT_SHADER_SOURCE
    );
    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const drawFrame = (elapsedSec: number) => {
      gl.uniform1f(timeLoc, elapsedSec);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    resize();

    if (prefersReducedMotion) {
      // Static crisp prism light leak frame for reduced-motion users
      drawFrame(4.2);
      const handleResizeStatic = () => {
        resize();
        drawFrame(4.2);
      };
      window.addEventListener('resize', handleResizeStatic);
      return () => {
        window.removeEventListener('resize', handleResizeStatic);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);
      };
    }

    const renderLoop = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - startTime) * 0.001 + 3.5;
        drawFrame(elapsed);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        startTime = performance.now();
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden prism-fallback-bg"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
      />
    </div>
  );
}
