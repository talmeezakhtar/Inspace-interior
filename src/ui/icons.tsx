import type { SVGProps } from 'react';

/** One stroke family for the whole site: 24px grid, 1.5 stroke, round caps. */
const I = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);

export const MenuIcon = () => <I><path d="M4 7h16M4 12h16M4 17h10" /></I>;
export const CloseIcon = () => <I><path d="M6 6l12 12M18 6L6 18" /></I>;
export const SearchIcon = () => <I><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></I>;
/** A clipboard: the quote list. */
export const ListIcon = () => <I><path d="M9 4h6v3H9z" /><path d="M9 5.5H6.5A1.5 1.5 0 0 0 5 7v12.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V7a1.5 1.5 0 0 0-1.5-1.5H15" /><path d="M8.5 11.5h7M8.5 15h4.5" /></I>;
export const PlusIcon = () => <I><path d="M12 5v14M5 12h14" /></I>;
export const MinusIcon = () => <I><path d="M5 12h14" /></I>;
export const ArrowRight = () => <I><path d="M5 12h14M13 6l6 6-6 6" /></I>;
export const ArrowLeft = () => <I><path d="M19 12H5M11 6l-6 6 6 6" /></I>;
export const CheckIcon = () => <I><path d="M5 12.5l4.5 4.5L19 7.5" /></I>;
export const TrashIcon = () => <I><path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7" /></I>;
export const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 16.4a7.4 7.4 0 0 1-3.8-1l-.3-.2-2.7.7.7-2.6-.2-.3A7.4 7.4 0 1 1 12 19.4Zm4.1-5.5c-.2-.1-1.3-.7-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6 6 0 0 1-3-2.6c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.4a.8.8 0 0 0-.6.3 2.5 2.5 0 0 0-.8 1.9 4.4 4.4 0 0 0 .9 2.3 10 10 0 0 0 3.9 3.4c1.4.6 2 .7 2.7.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" />
  </svg>
);
export const CameraIcon = () => <I><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="13" r="3.5" /></I>;
