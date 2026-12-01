import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

/**
 * "Save this look" (after space-portfolio's photo mode): render a fresh frame and read it back in
 * the same task, before the drawing buffer clears, then download it.
 */
export const snapLook = () => window.dispatchEvent(new Event('snap-look'));

export function Snapshot() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const snap = () => {
      gl.render(scene, camera);
      const a = document.createElement('a');
      a.href = gl.domElement.toDataURL('image/jpeg', 0.92);
      a.download = 'inspace-my-look.jpg';
      a.click();
    };
    window.addEventListener('snap-look', snap);
    return () => window.removeEventListener('snap-look', snap);
  }, [gl, scene, camera]);
  return null;
}
