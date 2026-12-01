import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AgXToneMapping } from 'three';
import { CATALOGUE, fullImage, RANGES, thumbImage, type CatalogueItem, type HardwareRange } from '../data/catalogue';
import { enquiryLink, productById } from '../data/products';
import { IDX } from '../data/tour';
import { scrollToStop } from '../lib/scroll';
import { useUI } from '../lib/store';
import { CabinetHandle, Safe, SmartLock, TattvaBamboo, VoltecKnob } from '../scene/Hardware';
import { ArrowRight, CloseIcon } from '../ui/icons';
import { ProductBody } from '../ui/ProductCard';

/** The 3D model for a catalogue piece, centred and scaled to fill the viewer. */
export function Model({ id }: { id: string }) {
  switch (id) {
    case 'tattva-bamboo':
      return <group scale={0.78} rotation={[0.15, 0.3, -0.62]}><TattvaBamboo position={[0, 0, -0.06]} /></group>;
    case 'ydme100nxt':
      return <group scale={1.7}><SmartLock position={[0, 0, -0.02]} /></group>;
    case 'voltec-v204':
      return <group scale={14}><VoltecKnob position={[0, 0, -0.015]} /></group>;
    case 'cabinet-handle':
      return <group scale={3.4}><CabinetHandle position={[0, 0, -0.02]} /></group>;
    case 'safe':
      return <group scale={1.25}><Safe position={[0, 0, 0]} /></group>;
    default:
      return null;
  }
}

function Viewer({ id }: { id: string }) {
  return (
    <div className="viewer" data-cursor="Drag">
      <Canvas dpr={[1, 2]} camera={{ position: [0.55, 0.15, 1.25], fov: 32 }} onCreated={({ gl }) => (gl.toneMapping = AgXToneMapping)}>
        <color attach="background" args={['#1d1916']} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[1, 2, 2]} intensity={2.2} color="#ffe6c8" />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffe1bd" position={[-2, 2, 2]} scale={[3, 2, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#bccbe8" position={[2, 0, 2]} scale={[2, 3, 1]} />
          <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 3, -1]} scale={2} />
        </Environment>
        <Model id={id} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.2} />
      </Canvas>
    </div>
  );
}

/** Modal for one catalogue piece: their photo, or our 3D model with live finishes when we have one. */
function Detail({ item, onClose }: { item: CatalogueItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<'3d' | 'photo'>(item.model ? '3d' : 'photo');
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    const close = () => onClose();
    d.addEventListener('close', close);
    return () => d.removeEventListener('close', close);
  }, [onClose]);
  const p = item.model ? productById[item.model] : null;
  const stop = p?.detail ?? (item.model === 'safe' ? 'bedroom' : null);

  return (
    <dialog ref={ref} className="hw-dialog" onClick={(e) => e.target === ref.current && ref.current?.close()} aria-label={item.name}>
      <button className="sheet-close" onClick={() => ref.current?.close()} aria-label="Close"><CloseIcon /></button>
      <div className="hw-dialog-grid">
        <div className="hw-media">
          {item.model && (
            <div className="hw-toggle" role="tablist">
              <button data-on={view === '3d'} onClick={() => setView('3d')}>3D</button>
              <button data-on={view === 'photo'} onClick={() => setView('photo')}>Photo</button>
            </div>
          )}
          {view === '3d' && item.model ? <Viewer id={item.model} /> : <img src={fullImage(item.thumb)} alt={item.name} />}
        </div>
        <div className="pcard hw-info">
          {p ? (
            <ProductBody id={p.id} />
          ) : (
            <div className="pcard-body">
              <p className="pcard-range">{item.range}</p>
              <h3 className="pcard-name">{item.name}</h3>
              {item.price && <p className="pcard-price">Listed at {item.price}</p>}
              <p className="pcard-blurb">Available to see and handle at the Haldwani showroom, with finishes to order.</p>
              <div className="pcard-cta">
                <a className="btn btn-solid" href={enquiryLink({ name: item.name } as never)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
                <a className="btn btn-line" href={item.url} target="_blank" rel="noreferrer">View product</a>
              </div>
            </div>
          )}
          {stop && (
            <button
              className="btn btn-line hw-tour"
              onClick={() => {
                if (p) useUI.getState().setPick(stop, p.id);
                ref.current?.close();
                scrollToStop(IDX[stop]);
              }}
            >
              See it in the home <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function HardwareWall() {
  const [range, setRange] = useState<HardwareRange | 'All'>('All');
  const [open, setOpen] = useState<CatalogueItem | null>(null);
  const [q, setQ] = useState('');
  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CATALOGUE.filter((c) => (range === 'All' || c.range === range) && (!term || `${c.name} ${c.range}`.toLowerCase().includes(term)));
  }, [range, q]);
  const count = (r: HardwareRange) => CATALOGUE.filter((c) => c.range === r).length;

  return (
    <section id="hardware" className="hardware" aria-labelledby="hw-title">
      <div className="hardware-head">
        <h2 id="hw-title" className="section-title">{CATALOGUE.length} pieces you can hold before you buy.</h2>
        <div className="tabs" role="tablist" aria-label="Hardware ranges">
          <button role="tab" aria-selected={range === 'All'} data-on={range === 'All'} onClick={() => setRange('All')}>
            All<span>{CATALOGUE.length}</span>
          </button>
          {RANGES.map((r) => (
            <button key={r} role="tab" aria-selected={range === r} data-on={range === r} onClick={() => setRange(r)}>
              {r}
              <span>{count(r)}</span>
            </button>
          ))}
        </div>
        <label className="hw-search">
          <span className="sr-only">Search hardware</span>
          <input type="search" placeholder={`Search ${CATALOGUE.length} pieces: leaf, knob, safe…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      {items.length === 0 && <p className="hw-empty">Nothing matches “{q}”. Try a design name like Birdie, or a range like knobs.</p>}
      <ul className="hw-grid" key={range}>
        {items.map((it, i) => (
          <li key={it.name} style={{ ['--i' as string]: Math.min(i, 16) }}>
            <button className="hw-card" onClick={() => setOpen(it)} data-cursor="Open">
              <span className="hw-frame">
                <img src={thumbImage(it.thumb)} alt="" loading="lazy" width={300} height={300} />
                {it.model && <span className="hw-badge">3D</span>}
              </span>
              <span className="hw-name">{it.name}</span>
              {range === 'All' && <span className="hw-range">{it.range}</span>}
            </button>
          </li>
        ))}
      </ul>
      {open && <Detail item={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
