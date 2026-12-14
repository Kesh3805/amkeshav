import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { formations, makeTargets, POOL, type Formation, type FormationId, type StageData } from "./formations";
import { worlds, type WorldId } from "./worlds";

/*
  The scene behind the homepage: one instanced mesh of rounded blocks, a camera, a key light and a studio
  environment for soft reflections. Every block is a damped spring pulled towards its formation's target, so a new
  formation rebuilds itself and a block you knock out of place finds its way back. One draw call.

  With reduced motion there are no springs and no knocking: every block is drawn where its formation puts it, and
  the scene renders only when that changes.
*/

export type StageInput = { formation: FormationId; world: WorldId; t: number };

export type Engine = {
  set(input: StageInput): void;
  destroy(): void;
};

const FOV = 28;
const CAM_Z = 80;

export function createEngine(canvas: HTMLCanvasElement, opts: { reduced: boolean; data: StageData }): Engine {
  const { reduced, data } = opts;
  const small = window.matchMedia("(max-width: 720px), (pointer: coarse)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);
  camera.position.set(0, 0, CAM_Z);

  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(26, 34, 52);
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 0.35));

  if (!small) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const sc = key.shadow.camera;
    sc.left = -48;
    sc.right = 48;
    sc.top = 36;
    sc.bottom = -36;
    sc.near = 10;
    sc.far = 160;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 4;
  }

  const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.13);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0, envMapIntensity: 0.85 });
  const mesh = new THREE.InstancedMesh(geometry, material, POOL);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = !small;
  mesh.receiveShadow = !small;
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  // Palettes, converted once to the renderer's working colour space.
  const palettes = Object.fromEntries(
    Object.entries(worlds).map(([id, w]) => [id, w.blocks.map((hex) => new THREE.Color(hex))]),
  ) as Record<WorldId, THREE.Color[]>;

  // ---------------------------------------------------------------- state

  const target = makeTargets();
  const pos = new Float32Array(POOL * 3);
  const vel = new Float32Array(POOL * 3);
  const rot = new Float32Array(POOL * 3);
  const spin = new Float32Array(POOL * 3);
  const scl = new Float32Array(POOL);
  const col = new Float32Array(POOL * 3);
  // Each block has its own stiffness, so a rebuild ripples instead of moving as one sheet.
  const stiff = new Float32Array(POOL);
  for (let i = 0; i < POOL; i++) stiff[i] = 26 + ((i * 7919) % 97) / 97 * 34;

  let input: StageInput = { formation: "hero", world: "cobalt", t: 0 };
  let formation: Formation = formations.hero;
  let time = 0;
  let first = true;
  let dirty = true;

  // Group placement: eased towards the frame the formation asks for.
  const place = { x: 0, y: 0, s: 1, pitch: 0, yaw: 0 };
  let visW = 1;
  let visH = 1;

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    visH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    visW = visH * camera.aspect;
    dirty = true;
  }

  function frameOf(f: Formation) {
    const narrow = camera.aspect < 0.85;
    let box: { x: number; y: number; w: number; h: number };
    if (f.frame === "wide") {
      box = narrow
        ? { x: 0, y: visH * 0.2, w: visW * 0.9, h: visH * 0.26 }
        : { x: 0, y: visH * 0.12, w: visW * 0.86, h: visH * 0.4 };
    } else if (f.frame === "right") {
      box = narrow
        ? { x: 0, y: visH * 0.19, w: visW * 0.84, h: visH * 0.42 }
        : { x: visW * 0.2, y: -visH * 0.02, w: visW * 0.5, h: visH * 0.72 };
    } else box = { x: 0, y: 0, w: visW, h: visH };
    return { x: box.x, y: box.y, s: Math.min(box.w / f.bounds[0], box.h / f.bounds[1]) };
  }

  // ---------------------------------------------------------------- pointer: knock blocks out of place

  const ndc = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const local = new THREE.Vector3();
  const inv = new THREE.Matrix4();
  const pointer = { x: 0, y: 0, nx: 0, ny: 0, has: false, moved: 0, lx: 0, ly: 0, dx: 0, dy: 0, shock: 0 };

  function toLocal(clientX: number, clientY: number) {
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    group.updateMatrixWorld();
    inv.copy(group.matrixWorld).invert();
    return local.copy(hit).applyMatrix4(inv);
  }

  const onMove = (e: PointerEvent) => {
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
    if (e.pointerType !== "mouse") return;
    const p = toLocal(e.clientX, e.clientY);
    if (!p) return;
    if (pointer.has) {
      pointer.dx += p.x - pointer.lx;
      pointer.dy += p.y - pointer.ly;
    }
    pointer.lx = p.x;
    pointer.ly = p.y;
    pointer.has = true;
  };
  const onLeave = () => {
    pointer.has = false;
  };
  const onDown = (e: PointerEvent) => {
    // A press (or a tap) sends a shock through the blocks under it. Not on links and buttons.
    if ((e.target as HTMLElement | null)?.closest("a, button, input, textarea, select, label")) return;
    const p = toLocal(e.clientX, e.clientY);
    if (!p) return;
    pointer.lx = p.x;
    pointer.ly = p.y;
    pointer.shock = 1;
  };

  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  // ---------------------------------------------------------------- the frame

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const c = new THREE.Color();

  function step(dt: number) {
    time += dt;
    formation.fill(target, input.t, reduced ? 0 : time, data);
    const pal = palettes[input.world];
    const snap = reduced || first;

    // Where the group goes, and how it leans towards the pointer.
    const fr = frameOf(formation);
    const ease = snap ? 1 : 1 - Math.exp(-dt * 3.2);
    place.x += (fr.x - place.x) * ease;
    place.y += (fr.y - place.y) * ease;
    place.s += (fr.s - place.s) * ease;
    const lean = reduced ? 0 : 1;
    place.pitch += (formation.pose[0] + pointer.ny * 0.1 * lean - place.pitch) * ease;
    place.yaw += (formation.pose[1] + pointer.nx * 0.22 * lean - place.yaw) * ease;
    group.position.set(place.x, place.y, 0);
    group.scale.setScalar(place.s);
    group.rotation.set(place.pitch, place.yaw, 0);

    // The pointer, in the group's own units.
    const R = 2.4 / place.s;
    const motion = Math.hypot(pointer.dx, pointer.dy);
    const shock = pointer.shock;
    const R2 = R * 3.2;

    for (let i = 0; i < POOL; i++) {
      const i3 = i * 3;
      const ts = target.scale[i];
      if (snap) {
        pos[i3] = target.pos[i3];
        pos[i3 + 1] = target.pos[i3 + 1];
        pos[i3 + 2] = target.pos[i3 + 2];
        vel[i3] = vel[i3 + 1] = vel[i3 + 2] = 0;
        rot[i3] = rot[i3 + 1] = 0;
        rot[i3 + 2] = target.tilt[i];
        spin[i3] = spin[i3 + 1] = spin[i3 + 2] = 0;
        scl[i] = ts;
        const tc = pal[target.tone[i]];
        col[i3] = tc.r;
        col[i3 + 1] = tc.g;
        col[i3 + 2] = tc.b;
      } else {
        const k = stiff[i];
        const damp = 2 * Math.sqrt(k) * 0.62;
        for (let a = 0; a < 3; a++) {
          const d = target.pos[i3 + a] - pos[i3 + a];
          vel[i3 + a] += (d * k - vel[i3 + a] * damp) * dt;
        }

        if (scl[i] > 0.05 && (pointer.has || shock)) {
          const dx = pos[i3] - pointer.lx;
          const dy = pos[i3 + 1] - pointer.ly;
          const d = Math.hypot(dx, dy) + 1e-4;
          if (motion > 0 && d < R) {
            // Pushed aside, and carried along with the pointer's movement.
            const f = 1 - d / R;
            vel[i3] += (dx / d) * f * 9 + pointer.dx * f * 26;
            vel[i3 + 1] += (dy / d) * f * 9 + pointer.dy * f * 26;
            vel[i3 + 2] += f * Math.min(motion * 40, 14);
            spin[i3] += pointer.dy * f * 30;
            spin[i3 + 1] -= pointer.dx * f * 30;
          }
          if (shock && d < R2) {
            const f = 1 - d / R2;
            vel[i3] += (dx / d) * f * 34;
            vel[i3 + 1] += (dy / d) * f * 34;
            vel[i3 + 2] += f * 30;
            spin[i3] += (dy / d) * f * 14;
            spin[i3 + 1] -= (dx / d) * f * 14;
          }
        }

        pos[i3] += vel[i3] * dt;
        pos[i3 + 1] += vel[i3 + 1] * dt;
        pos[i3 + 2] += vel[i3 + 2] * dt;

        // Rotation springs back to square, with a tumble taken from how fast the block is travelling.
        const kr = 30;
        const dr = 2 * Math.sqrt(kr) * 0.5;
        spin[i3] += (-rot[i3] * kr - spin[i3] * dr + vel[i3 + 1] * 0.5) * dt;
        spin[i3 + 1] += (-rot[i3 + 1] * kr - spin[i3 + 1] * dr - vel[i3] * 0.5) * dt;
        spin[i3 + 2] += ((target.tilt[i] - rot[i3 + 2]) * kr - spin[i3 + 2] * dr) * dt;
        rot[i3] += spin[i3] * dt;
        rot[i3 + 1] += spin[i3 + 1] * dt;
        rot[i3 + 2] += spin[i3 + 2] * dt;

        scl[i] += (ts - scl[i]) * (1 - Math.exp(-dt * (4 + k * 0.12)));
        const tc = pal[target.tone[i]];
        const ce = 1 - Math.exp(-dt * 5);
        col[i3] += (tc.r - col[i3]) * ce;
        col[i3 + 1] += (tc.g - col[i3 + 1]) * ce;
        col[i3 + 2] += (tc.b - col[i3 + 2]) * ce;
      }

      const s = scl[i] < 0.004 ? 0 : scl[i];
      e.set(rot[i3], rot[i3 + 1], rot[i3 + 2]);
      q.setFromEuler(e);
      v3.set(pos[i3], pos[i3 + 1], pos[i3 + 2]);
      s3.set(s, s, s);
      m.compose(v3, q, s3);
      mesh.setMatrixAt(i, m);
      c.setRGB(col[i3], col[i3 + 1], col[i3 + 2]);
      mesh.setColorAt(i, c);
    }

    pointer.dx = pointer.dy = 0;
    pointer.shock = 0;
    first = false;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // ---------------------------------------------------------------- loop

  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (reduced && !dirty) return;
    dirty = false;
    step(dt);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  raf = requestAnimationFrame(loop);

  return {
    set(next) {
      if (next.formation !== input.formation) formation = formations[next.formation];
      if (next.formation !== input.formation || next.world !== input.world || next.t !== input.t) dirty = true;
      input = next;
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
