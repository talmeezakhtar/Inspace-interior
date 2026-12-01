import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { STOPS, type Stop } from '../data/tour';
import { tour, useUI } from '../lib/store';
import { FRAMES, finePointer, reducedMotion, type Frame } from '../lib/viewport';

const DEG = Math.PI / 180;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Solve where the camera must stand so the stop's subject fills the subject area for this
 * screen shape. Exteriors dolly back; rooms hit maxDist and widen the lens instead.
 */
function solvePose(s: Stop, f: Frame, aspect: number) {
  const [w, h] = s.size;
  let vfov = f.fov * DEG;
  const tv = Math.tan(vfov / 2) * f.fy;
  const th = Math.tan(vfov / 2) * aspect * f.fx;
  let dist = Math.max(w / 2 / th, h / 2 / tv);
  if (s.maxDist && dist > s.maxDist) {
    dist = s.maxDist;
    const need = Math.max(h / 2 / dist / f.fy, w / 2 / dist / f.fx / aspect);
    vfov = Math.min(2 * Math.atan(need), 82 * DEG);
  }
  const target = new Vector3(...s.target);
  const dir = new Vector3(...s.dir).normalize();
  return { pos: target.clone().addScaledVector(dir, dist), look: target, fov: vfov / DEG };
}

export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const vclass = useUI((s) => s.vclass);
  const frame = FRAMES[vclass];
  const aspect = size.width / size.height;

  const path = useMemo(() => {
    const poses = STOPS.map((s) => solvePose(s, frame, aspect));
    const pts: Vector3[] = [];
    const looks: Vector3[] = [];
    const idx: number[] = [];
    STOPS.forEach((s, i) => {
      if (i > 0) s.via?.forEach((v) => (pts.push(new Vector3(...v.pos)), looks.push(new Vector3(...v.look))));
      idx.push(pts.length);
      pts.push(poses[i].pos);
      looks.push(poses[i].look);
    });
    return {
      poses,
      idx,
      n: pts.length,
      pos: new CatmullRomCurve3(pts, false, 'centripetal'),
      look: new CatmullRomCurve3(looks, false, 'centripetal'),
    };
  }, [frame, aspect]);

  const state = useRef({ t: 0, mx: 0, my: 0, look: new Vector3(), right: new Vector3(), up: new Vector3() });
  const reduced = useMemo(reducedMotion, []);
  const fine = useMemo(finePointer, []);

  useFrame((_, dt) => {
    const st = state.current;
    st.t = reduced ? tour.t : MathUtils.damp(st.t, tour.t, 5, dt);
    tour.st = st.t;
    const last = STOPS.length - 1;
    const t = MathUtils.clamp(st.t, 0, last);
    const i = Math.min(Math.floor(t), last - 1);
    let f = t - i;
    f = reduced ? (f < 0.5 ? 0 : 1) : ease(f);

    const u = (path.idx[i] + (path.idx[i + 1] - path.idx[i]) * f) / (path.n - 1);
    path.pos.getPoint(u, camera.position);
    path.look.getPoint(u, st.look);
    if (tour.intro !== 1) camera.position.sub(st.look).multiplyScalar(tour.intro).add(st.look);

    // Gentle parallax on mouse pointers only.
    if (fine && !reduced) {
      st.mx = MathUtils.damp(st.mx, tour.mx, 3, dt);
      st.my = MathUtils.damp(st.my, tour.my, 3, dt);
      const d = camera.position.distanceTo(st.look);
      camera.lookAt(st.look);
      st.right.setFromMatrixColumn(camera.matrix, 0);
      st.up.setFromMatrixColumn(camera.matrix, 1);
      st.look.addScaledVector(st.right, st.mx * d * 0.04).addScaledVector(st.up, -st.my * d * 0.03);
    }
    camera.lookAt(st.look);

    // Slow handheld drift so held shots never look frozen.
    if (!reduced) {
      const d = camera.position.distanceTo(st.look);
      const time = performance.now() / 1000;
      st.right.setFromMatrixColumn(camera.matrix, 0);
      st.up.setFromMatrixColumn(camera.matrix, 1);
      camera.position.addScaledVector(st.right, Math.sin(time * 0.21) * d * 0.012).addScaledVector(st.up, Math.sin(time * 0.17) * d * 0.006);
      camera.lookAt(st.look);
    }

    camera.fov = MathUtils.lerp(path.poses[i].fov, path.poses[i + 1].fov, f);
    // Push the subject off-centre so it clears the copy panel.
    camera.setViewOffset(size.width, size.height, frame.sx * size.width, frame.sy * size.height, size.width, size.height);
    camera.updateProjectionMatrix();
  });

  return null;
}
