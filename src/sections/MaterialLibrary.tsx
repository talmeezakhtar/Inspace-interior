import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { AgXToneMapping, MathUtils, MeshStandardMaterial, type Group, type Material } from 'three';
import { productById, type FinishTarget } from '../data/products';
import { IDX } from '../data/tour';
import { useInView } from '../lib/inView';
import { scrollToStop } from '../lib/scroll';
import { useUI } from '../lib/store';
import { applyFinish, VENEER_SCAN } from '../scene/materials';
import { laminate, scan, tintFor } from '../scene/textures';

/** One shelf per range. Each board knows which product/finish it is and where it lives in the tour. */
interface Board { name: string; hex: string }
interface Shelf {
  id: string;
  label: string;
  line: string;
  product: string;
  target: FinishTarget;
  stop: string;
  boards: Board[];
}

const fin = (id: string) => productById[id].finishes!.map((f) => ({ name: f.name, hex: f.hex }));
const SHELVES: Shelf[] = [
  { id: 'veneers', label: 'Veneers', line: 'Five natural species, each scanned from a real leaf.', product: 'veneer', target: 'wall', stop: 'surfaces', boards: fin('veneer') },
  { id: 'flooring', label: 'Wooden flooring', line: 'Engineered planks in four tones.', product: 'flooring', target: 'floor', stop: 'surfaces', boards: fin('flooring') },
  { id: 'laminates', label: 'Laminates', line: 'Matte high-pressure laminates for kitchens and wardrobes.', product: 'laminate', target: 'laminate', stop: 'fittings', boards: fin('laminate') },
  { id: 'decoratives', label: 'Decoratives', line: 'Fluted panels that catch the light.', product: 'fluted', target: 'fluted', stop: 'surfaces', boards: fin('fluted') },
  { id: 'plywood', label: 'Plywood', line: 'The core under every finish here.', product: 'bwp-plywood', target: 'none', stop: 'inside', boards: [{ name: 'BWP plywood', hex: '#c9a77b' }] },
];

const W = 0.34, H = 0.64, T = 0.018, GX = 0.12, GY = 0.26;

/** Grid for a shelf at this screen class; the canvas takes the same aspect so boards fill it. */
function layoutFor(shelf: Shelf, compact: boolean) {
  const n = shelf.boards.length;
  const cols = compact ? Math.min(3, n) : n;
  const rows = Math.ceil(n / cols);
  const spanX = cols * W + (cols - 1) * GX + 0.3;
  const spanY = rows * H + (rows - 1) * GY + 0.45;
  return { cols, rows, spanX, spanY, aspect: Math.max(spanX / spanY, compact ? 0.78 : 1.9) };
}

/** Plywood edge shown on every sample, because every sample sits on a ply substrate. */
let edgeMat: MeshStandardMaterial | null = null;
function edge() {
  if (!edgeMat) {
    const s = scan('plywood', [1, 0.08], true);
    edgeMat = new MeshStandardMaterial({ map: s.map, normalMap: s.normal, color: tintFor('plywood', '#d2b285'), roughness: 0.85 });
  }
  return edgeMat;
}

function faceMaterial(shelf: Shelf, b: Board): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 0.7 });
  const use = (id: Parameters<typeof scan>[0], repeat: [number, number], rotate: boolean) => {
    const s = scan(id, repeat, rotate);
    Object.assign(m, { map: s.map, normalMap: s.normal, roughnessMap: s.rough });
    m.color.copy(tintFor(id, b.hex));
  };
  if (shelf.id === 'veneers') use(VENEER_SCAN[b.name], [0.5, 1], true);
  else if (shelf.id === 'flooring') use('wood_floor', [0.4, 0.75], false);
  else if (shelf.id === 'plywood') use('plywood', [0.5, 1], true);
  else if (shelf.id === 'laminates') Object.assign(m, { map: laminate(b.hex), roughness: 0.62 });
  else m.color.set(b.hex);
  return m;
}

function Boards({ shelf, compact, selected, onSelect }: { shelf: Shelf; compact: boolean; selected: number; onSelect: (i: number) => void }) {
  const { cols, rows, spanX, spanY } = layoutFor(shelf, compact);
  const mats = useMemo(() => shelf.boards.map((b) => faceMaterial(shelf, b)), [shelf]);
  const groups = useRef<(Group | null)[]>([]);
  const born = useRef(performance.now());
  const [hover, setHover] = useState(-1);
  const { camera, size, pointer } = useThree();

  // Fit the shelf to the canvas for any aspect ratio.
  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const fov = MathUtils.degToRad(26);
    const dist = Math.max(spanY / 2 / Math.tan(fov / 2), spanX / 2 / (Math.tan(fov / 2) * aspect));
    camera.position.lerp({ x: 0, y: 0.02, z: dist } as never, 1 - Math.exp(-6 * dt));
    camera.lookAt(0, 0, 0);

    const t = (performance.now() - born.current) / 1000;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const drop = MathUtils.clamp((t - i * 0.07) / 0.9, 0, 1);
      const e = 1 - Math.pow(1 - drop, 4);
      const sel = i === selected, hov = i === hover;
      const col = i % cols, row = Math.floor(i / cols);
      const x = (col - (cols - 1) / 2) * (W + GX);
      const y = ((rows - 1) / 2 - row) * (H + GY) + (1 - e) * 1.2;
      g.position.x = x;
      g.position.y = MathUtils.damp(g.position.y, y, 14, dt);
      g.position.z = MathUtils.damp(g.position.z, sel ? 0.22 : hov ? 0.07 : 0, 8, dt);
      const ry = sel ? Math.sin(t * 0.8) * 0.55 : hov ? pointer.x * 0.35 : 0;
      g.rotation.y = MathUtils.damp(g.rotation.y, ry, 6, dt);
      g.rotation.x = MathUtils.damp(g.rotation.x, hov && !sel ? -pointer.y * 0.12 : 0, 6, dt);
    });
  });

  const e = edge();
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <mesh key={`rail${r}`} position={[0, ((rows - 1) / 2 - r) * (H + GY) + H / 2 + 0.07, 0.02]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.006, 0.006, spanX - 0.1, 12]} />
          <meshStandardMaterial color="#b8894b" metalness={1} roughness={0.3} />
        </mesh>
      ))}
      {shelf.boards.map((b, i) => (
        <group
          key={`${shelf.id}-${b.name}`}
          ref={(g) => void (groups.current[i] = g)}
          position={[0, 2, 0]}
          onPointerOver={(ev) => (ev.stopPropagation(), setHover(i), (document.body.style.cursor = 'pointer'))}
          onPointerOut={() => (setHover(-1), (document.body.style.cursor = ''))}
          onClick={(ev) => (ev.stopPropagation(), onSelect(i === selected ? -1 : i))}
        >
          <mesh castShadow receiveShadow material={[e, e, e, e, mats[i], e] as Material[]}>
            <boxGeometry args={[W, H, T]} />
          </mesh>
          {shelf.id === 'decoratives' &&
            Array.from({ length: 6 }, (_, k) => (
              <mesh key={k} position={[(k - 2.5) * 0.054, 0, T / 2]} castShadow material={mats[i]}>
                <cylinderGeometry args={[0.026, 0.026, H - 0.02, 16]} />
              </mesh>
            ))}
          {/* brass hook to the rail */}
          <mesh position={[0, H / 2 + 0.035, 0.01]}>
            <torusGeometry args={[0.022, 0.004, 8, 24]} />
            <meshStandardMaterial color="#b8894b" metalness={1} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Felt() {
  const m = useMemo(() => {
    const s = scan('rough_linen', [8, 8]);
    return new MeshStandardMaterial({ map: s.map, normalMap: s.normal, color: tintFor('rough_linen', '#2b2420'), roughness: 1 });
  }, []);
  return (
    <mesh position-z={-0.03} receiveShadow material={m}>
      <planeGeometry args={[12, 8]} />
    </mesh>
  );
}

export function MaterialLibrary() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, '400px');
  const compact = useUI((s) => s.vclass === 'tall' || s.vclass === 'portrait');
  const [shelfI, setShelfI] = useState(0);
  const [sel, setSel] = useState(-1);
  const shelf = SHELVES[shelfI];
  const board = sel >= 0 ? shelf.boards[sel] : null;
  const product = productById[shelf.product];

  const tryInHome = () => {
    const ui = useUI.getState();
    if (board && shelf.target !== 'none') {
      ui.setFinish(shelf.target, board.name);
      applyFinish(shelf.target, board.name);
    }
    ui.setPick(shelf.stop, shelf.product);
    scrollToStop(IDX[shelf.stop]);
  };

  return (
    <section id="materials" ref={ref} className="library" aria-labelledby="lib-title">
      <div className="library-head">
        <h2 id="lib-title" className="section-title">Every finish, on the wall.</h2>
        <div className="tabs" role="tablist" aria-label="Ranges">
          {SHELVES.map((s, i) => (
            <button key={s.id} role="tab" aria-selected={i === shelfI} data-on={i === shelfI} onClick={() => (setShelfI(i), setSel(-1))}>
              {s.label}
              <span>{s.boards.length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="library-body">
        <div className="library-canvas" data-cursor="Open" style={{ aspectRatio: String(layoutFor(shelf, compact).aspect) }}>
          {inView && (
            <Canvas
              shadows="percentage"
              dpr={[1, 2]}
              camera={{ fov: 26, position: [0, 0, 4], near: 0.1, far: 20 }}
              onCreated={({ gl }) => (gl.toneMapping = AgXToneMapping)}
            >
              <color attach="background" args={['#1d1916']} />
              <ambientLight intensity={0.25} />
              <directionalLight position={[-1.5, 2.5, 3]} intensity={2.4} color="#ffe3c4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
              <spotLight position={[1.5, 1.8, 2.5]} angle={0.6} penumbra={1} intensity={6} color="#ffd9a8" />
              <Environment resolution={64} frames={1}>
                <Lightformer form="rect" intensity={2} color="#ffe1bd" position={[-2, 2, 3]} scale={[4, 2, 1]} />
                <Lightformer form="rect" intensity={0.8} color="#bccbe8" position={[3, 1, 2]} scale={[3, 2, 1]} />
              </Environment>
              <Felt />
              <Boards key={shelf.id} shelf={shelf} compact={compact} selected={sel} onSelect={setSel} />
            </Canvas>
          )}
        </div>

        <aside className="library-info" aria-live="polite">
          <p className="pcard-range">{shelf.label}</p>
          <h3 className="pcard-name">{board ? board.name : product.name}</h3>
          <p className="pcard-blurb">{board ? product.blurb : shelf.line}</p>
          <div className="swatches library-swatches" role="group" aria-label={`${shelf.label} samples`}>
            {shelf.boards.map((b, i) => (
              <button
                key={b.name}
                className="swatch"
                style={{ ['--sw' as string]: b.hex }}
                data-on={i === sel}
                aria-pressed={i === sel}
                aria-label={b.name}
                title={b.name}
                onClick={() => setSel(i === sel ? -1 : i)}
              />
            ))}
          </div>
          {!board && <p className="library-hint">Tap a sample to take it off the wall.</p>}
          {board && (
            <ul className="pcard-specs">
              {product.specs.map((s) => <li key={s}>{s}</li>)}
            </ul>
          )}
          <div className="pcard-cta">
            <button className="btn btn-solid" onClick={tryInHome}>
              {board && shelf.target !== 'none' ? 'Try it in the home' : 'See it in the home'}
            </button>
            {board && (
              <a className="btn btn-line" href={`https://wa.me/919650622273?text=${encodeURIComponent(`Hi Inspace, I'd like a sample of ${shelf.label.toLowerCase()} in ${board.name}.`)}`} target="_blank" rel="noreferrer">
                Ask for a sample
              </a>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
