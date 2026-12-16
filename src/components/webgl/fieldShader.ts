/*
  The field: a sheet of contour lines, one of them hot. Above the hot line the contours run straight ("has to be
  right"); below it they are pushed around by layered noise ("allowed to be wrong"). uOrder pulls the whole sheet
  straight as the reader scrolls, and the pointer drags a small lens through it.

  One full-screen triangle, one fragment shader, no textures. Simplex noise after Ashima Arts / Stefan Gustavson
  (MIT).
*/

export const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const fragment = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMouseOn;
  uniform float uOrder;
  uniform float uSeam;
  uniform float uLines;
  uniform float uChaos;
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uHot;
  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);

    // How far below the hot line this pixel is: 0 above it, 1 well below.
    float below = smoothstep(uSeam + 0.04, uSeam - 0.32, uv.y);
    float t = uTime * 0.055;

    // Layered, domain-warped noise. Only the region below the seam is allowed to move much.
    vec2 q = vec2(snoise(vec3(p * 1.3, t)), snoise(vec3(p * 1.3 + 7.1, t)));
    float warp = snoise(vec3(p * 2.1 + q * 1.4, t * 1.4)) + 0.35 * snoise(vec3(p * 5.0 - q, t * 2.0));
    float amp = mix(0.0025, 0.16 * uChaos, below) * (1.0 - uOrder);

    // The pointer's lens: a soft ring of ripples where the reader points.
    vec2 m = vec2(uMouse.x * aspect, uMouse.y);
    float md = length(p - m);
    float lens = exp(-md * md * 14.0) * uMouseOn;

    float y = uv.y + warp * amp + lens * 0.018 * sin(md * 48.0 - uTime * 2.4);
    // Contours are counted from the seam, so the hot one sits exactly at uSeam rather than at the nearest line.
    float f = (y - uSeam) * uLines;

    // Thin anti-aliased lines at every whole contour.
    float d = abs(fract(f) - 0.5);
    float w = fwidth(f);
    float line = smoothstep(w * 1.6, 0.0, abs(d - 0.5));

    // One contour is the seam: hot, with a slow pulse travelling along it.
    float idx = floor(f + 0.5);
    float isSeam = 1.0 - step(0.5, abs(idx));
    float pulse = 0.55 + 0.45 * sin(p.x * 3.2 - uTime * 0.9);

    // Brightness: quiet above, a little busier below, brighter in the lens.
    float shade = 0.11 + 0.17 * below + 0.38 * lens;
    vec3 col = uBg;
    // A faint warm bloom under the seam, so the hot line sits in its own light.
    float bloom = exp(-pow((uv.y - uSeam) * 5.0, 2.0)) * 0.08;
    col += uHot * bloom * (1.0 - uOrder * 0.6);
    col = mix(col, uInk, line * shade * (1.0 - isSeam));
    col = mix(col, uHot, line * isSeam * pulse);

    // Vignette and grain.
    vec2 c = uv - 0.5;
    col *= 1.0 - dot(c, c) * 0.9;
    col += (hash(uv * uRes + fract(uTime) * 61.0) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`;
