import type { CSSProperties } from 'react';
import type { ShopItem } from '../data/shop';

/** Texture behind each material kind; laminates and fluted panels are flat colour with relief. */
const TEX: Partial<Record<ShopItem['kind'], string>> = {
  veneer: '/tex/oak_veneer_01_diff.jpg',
  flooring: '/tex/wood_floor_diff.jpg',
  plywood: '/tex/plywood_diff.jpg',
};

/**
 * A product's picture: its photo, or (for materials) a lit swatch drawn from the scanned texture
 * tinted to the chosen finish. Cheap stand-in for Bunakar's rendered fabric chips.
 */
export function Thumb({ item, variant, size }: { item: ShopItem; variant?: string; size?: 'lg' }) {
  const v = item.variants?.find((x) => x.name === variant) ?? item.variants?.[0];
  if (item.thumb && item.kind !== 'veneer')
    return <img className="thumb thumb-photo" src={size === 'lg' && item.photos ? item.photos[0] : item.thumb} alt="" loading="lazy" draggable={false} />;
  const style = { '--sw': v?.hex ?? '#a47c52', '--tex': TEX[item.kind] ? `url(${TEX[item.kind]})` : 'none' } as CSSProperties;
  return <span className="thumb thumb-swatch" data-kind={item.kind} style={style} aria-hidden="true" />;
}
