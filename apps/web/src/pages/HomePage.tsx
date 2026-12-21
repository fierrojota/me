import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import './home.css';
import './backdrop.css';
import { Header } from '../components/home/Header';
import { Hero } from '../components/home/Hero';
import { Builder } from '../components/home/Builder';
import { FeaturedSystems } from '../components/home/FeaturedSystems';
import { Connect } from '../components/home/Connect';
import { PointerGlow } from '../components/home/PointerGlow';

export function HomePage() {
  const { hash } = useLocation();
  const firstScroll = useRef(true);

  // A layout effect so the jump happens before the header computes its active
  // section (a passive effect); then the nav indicator is first placed under the
  // landed section instead of sliding through every section on the way. The
  // first jump is instant: arriving on a link is not a scroll the visitor asked
  // to watch. Later hash changes (nav clicks) keep the CSS smooth scroll.
  useLayoutEffect(() => {
    const instant = firstScroll.current;
    firstScroll.current = false;
    if (!hash) return;
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView(instant ? { behavior: 'instant' } : undefined);
  }, [hash]);

  return (
    <>
      <PointerGlow />
      <Header />
      <main>
        <Hero />
        <Builder />
        <FeaturedSystems />
        <Connect />
      </main>
    </>
  );
}
