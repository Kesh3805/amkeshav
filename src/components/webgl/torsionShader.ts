/*
  Torsion: one steel blade per registered experiment, standing edge to edge across the screen. Above the seam they
  are flush, one wall. Below it each turns about its own upright axis, further the lower it goes, by how its
  experiment ended. Steel under a cold key from the right; the failed ones carry the hot colour of the strip.

  Orthographic, in CSS pixels, so every experiment gets the same width. One instanced plane, twisted here in the
  vertex shader; the normal follows from the angle, so no light or environment map is needed.
*/

export const vertex = /* glsl */ `
  attribute float aIndex;
  attribute float aRest;   // how far this blade turns at the foot of the wall, in radians
  attribute float aKeep;   // 1 for a failed experiment: it stays turned when the rest close
  attribute float aSwing;  // the pointer's push, sprung on the CPU

  uniform vec2 uRes;
  uniform float uCount;
  uniform float uSeam;
  uniform float uTime;
  uniform float uOrder;
  uniform float uOpen;

  varying float vU;
  varying float vAngle;
  varying float vDepth;
  varying float vY;
  varying float vKeep;
  varying float vSeed;

  void main() {
    float pitch = uRes.x / uCount;
    float y = uv.y * uRes.y;
    float seamY = uSeam * uRes.y;
    float depth = clamp((seamY - y) / max(seamY, 1.0), 0.0, 1.0);

    float seed = fract(sin((aIndex + 1.0) * 91.17) * 4375.85);
    float breath = 0.05 * sin(uTime * (0.35 + 0.3 * seed) + seed * 6.2831);
    float held = mix(1.0 - uOrder, 1.0, aKeep);
    float angle = ((aRest + breath) * uOpen * held + aSwing * (1.0 - 0.6 * uOrder)) * pow(depth, 1.45);

    float u = uv.x - 0.5;
    // A hair wider than its pitch, so the closed wall shows no gaps.
    float w = pitch + 0.75;
    vec3 p = vec3((aIndex + 0.5) * pitch + u * w * cos(angle), y, u * w * sin(angle));

    vU = u;
    vAngle = angle;
    vDepth = depth;
    vY = y;
    vKeep = aKeep;
    vSeed = seed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const fragment = /* glsl */ `
  precision highp float;

  uniform vec2 uRes;
  uniform float uSeam;
  uniform float uPitch;
  uniform vec3 uBg;
  uniform vec3 uInk;
  uniform vec3 uHot;

  varying float vU;
  varying float vAngle;
  varying float vDepth;
  varying float vY;
  varying float vKeep;
  varying float vSeed;

  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

  void main() {
    // Each blade is very slightly crowned, so light rolls across it instead of switching on and off.
    float a = vAngle + vU * 0.62;
    vec3 n = vec3(-sin(a), 0.0, cos(a));
    if (n.z < 0.0) n = -n;

    float fromSeam = uSeam * uRes.y - vY;            // px, positive below

    // Brushed along its length: soft upright streaks, a few to a blade, that only show where light lands.
    float x = (vU + 0.5) * 9.0 + vSeed * 97.0;
    float brush = 0.93 + 0.07 * mix(hash(floor(x)), hash(floor(x) + 1.0), smoothstep(0.0, 1.0, fract(x)));

    // Cold key from the right, in front: a broad sheen, then a tight band that slides along the twist.
    float k = max(dot(n, normalize(vec3(0.62, 0.0, 0.78))), 0.0);
    float key = 0.10 * pow(k, 3.0) + 0.30 * pow(k, 18.0) + 0.42 * pow(k, 90.0);
    // A weaker return from the left, so faces turned away still read as metal.
    float r = max(dot(n, normalize(vec3(-0.80, 0.0, 0.6))), 0.0);
    float fill = 0.13 * pow(r, 12.0);

    // The wall above the seam, and the first stretch below it where the type sits, stay dark.
    float lit = mix(0.10, 1.0, smoothstep(0.22, 0.78, vDepth));
    vec3 steel = uInk * vec3(0.86, 0.94, 1.04) * (key + fill);

    // Only a failed experiment's blade carries the hot colour, and only below the seam, so they can be counted.
    float body = 0.10 * pow(k, 2.0) + 0.86 * pow(k, 6.0) + 0.7 * pow(r, 5.0);
    vec3 hot = uHot * body + vec3(1.0, 0.62, 0.42) * 0.42 * pow(k, 70.0);

    vec3 col = uBg + uInk * 0.014 * brush;
    col += mix(steel, hot, vKeep * smoothstep(0.0, 0.2, vDepth)) * brush * lit;

    // The hairline between closed blades.
    float edge = smoothstep(0.5 - 1.2 / uPitch, 0.5, abs(vU));
    col *= 1.0 - 0.45 * edge;

    // The strip, and the little it throws on to the wall either side.
    float d = abs(fromSeam);
    col += uHot * 0.16 * exp(-d / 20.0);
    col = mix(col, uHot, 1.0 - smoothstep(1.1, 2.1, d));

    gl_FragColor = vec4(col, 1.0);
  }
`;
