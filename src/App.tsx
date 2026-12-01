import { lazy, Suspense, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useSmoothScroll, useViewport } from './lib/scroll';
import DoodleFooter from './ui/DoodleFooter';
import { SiteHeader } from './ui/SiteHeader';
import { Toaster } from './ui/Toast';
import { FloatingWhatsApp } from './ui/bits';

// The 3D home and product viewers are heavy; each route loads only what it shows.
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const Product = lazy(() => import('./pages/Product'));
const Quote = lazy(() => import('./pages/Quote'));

/** New page: start at the top, or at the #section the link names. */
function ScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const doc = document.documentElement;
    doc.dataset.home = String(pathname === '/');
    if (pathname !== '/') {
      doc.dataset.solid = 'true';
      doc.dataset.hero = 'false';
      document.getElementById('poster')?.classList.add('gone'); // the 3D loader's placeholder is home-only
    }
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView(), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  useSmoothScroll();
  useViewport();
  return (
    <>
      <ScrollOnNavigate />
      <SiteHeader />
      <main id="top">
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:range" element={<Shop />} />
            <Route path="/p/:slug" element={<Product />} />
            <Route path="/quote" element={<Quote />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <DoodleFooter />
      <Toaster />
      <FloatingWhatsApp />
    </>
  );
}

function NotFound() {
  return (
    <section className="page page-empty">
      <h1 className="page-title">That page isn't on the shelf.</h1>
      <p className="muted">The link may be old. Everything Inspace stocks is in the catalogue.</p>
      <Link className="btn btn-solid" to="/shop">Browse the catalogue</Link>
    </section>
  );
}
