import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { I18nextProvider } from 'react-i18next';
import es from '../locales/es/home.json';
import { testI18n } from '../lib/test-i18n';
import { projects } from '../data/projects';
import { HomePage } from './HomePage';

const projectById = (id: string) => projects.find((p) => p.id === id)!;

function renderHomePage() {
  return render(
    <I18nextProvider i18n={testI18n}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </I18nextProvider>,
  );
}

describe('HomePage', () => {
  describe('AC-1 — Header/Nav', () => {
    it('renders header/nav landmarks, brand and nav links, with no CONNECT.EXE cta', () => {
      renderHomePage();
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByText(es.header.wordmark)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: es.header.nav.about })).toHaveAttribute('href', '/#the-builder');
      expect(screen.getByRole('link', { name: es.header.nav.systems })).toHaveAttribute('href', '/#featured-systems');
      expect(screen.getByRole('link', { name: es.header.nav.connect })).toHaveAttribute('href', '/#connect');
      expect(screen.queryByText(es.header.connect)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: es.header.connect })).not.toBeInTheDocument();
      // Queried by label, not by role: the toggle is a bare <summary>, whose
      // implicit button role comes from HTML-AAM and is not mapped by jsdom.
      // Real browsers expose it (plus aria-expanded) — that is why the
      // explicit role="button" was removed.
      expect(screen.getByLabelText(es.header.nav.menuLabel)).toBeInTheDocument();
      // Language toggle is hidden (07-brand-alignment AC-2).
      expect(screen.queryByRole('group', { name: es.header.languageLabel })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'EN' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'ES' })).not.toBeInTheDocument();
    });

    it('renders the brand as a link to #init', () => {
      renderHomePage();
      expect(screen.getByRole('link', { name: es.header.wordmark })).toHaveAttribute('href', '#init');
    });
  });

  describe('AC-2 — Hero', () => {
    it('renders the headline highlight, subcopy and both CTAs, with no status chip above them', () => {
      const { container } = renderHomePage();
      expect(container.querySelector('#init .chip')).toBeNull();
      // The colon sits against the highlight: no space, no dash (10-identity-polish DD-2).
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'EL INGENIERO QUE LE PONE PROCESO A TODO: AL CÓDIGO Y A LA VIDA.',
        { normalizeWhitespace: false },
      );
      expect(screen.getByText(es.hero.headlineHighlight)).toBeInTheDocument();
      expect(screen.getByText(es.hero.headlinePrefix, { exact: false })).toBeInTheDocument();
      expect(screen.getByText(new RegExp(es.hero.subcopy.slice(0, 40)))).toBeInTheDocument();
      expect(screen.getByRole('link', { name: es.hero.ctaPrimary })).toHaveAttribute('href', '#featured-systems');
      expect(screen.getByRole('link', { name: es.hero.ctaSecondary })).toHaveAttribute('href', '#the-builder');
    });
  });

  describe('AC-3 — About/Builder', () => {
    it('renders the builder image, facts, pull-quote and two stat cards', () => {
      renderHomePage();
      const image = screen.getByRole('img', { name: es.builder.imageAlt });
      expect(image).toBeInTheDocument();
      expect(image.getAttribute('alt')).not.toBe('');
      expect(screen.getByText(new RegExp(es.builder.factRolePrefix))).toBeInTheDocument();
      expect(screen.getByText(es.builder.factSpecialization)).toBeInTheDocument();
      expect(screen.getByText(es.builder.factPhilosophy)).toBeInTheDocument();
      expect(screen.getByText(es.builder.factHuman)).toBeInTheDocument();
      expect(screen.getByText(es.builder.factPillars)).toBeInTheDocument();
      // Literal copy, not read from the JSON: lists join with commas, no dots or emoji (10-identity-polish AC-3).
      expect(screen.getByText('> STACK: React, NestJS, MongoDB, Flutter')).toBeInTheDocument();
      expect(screen.getByText('> OFFLINE: Esposo, papá de dos hijas, entreno básquetbol')).toBeInTheDocument();
      expect(screen.getByText('> PILARES: Ingeniería y carrera, vida en construcción, biblioteca')).toBeInTheDocument();
      expect(screen.getByText(es.builder.quote)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.builder.stat1Title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.builder.stat2Title })).toBeInTheDocument();
      // Literal copy: each stat states something the site or the channel can show (CONSTITUTION P6).
      expect(screen.getByRole('heading', { name: 'SPEC_ANTES_QUE_CÓDIGO' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'DEL_PROTOTIPO_A_APP_REAL' })).toBeInTheDocument();
      expect(screen.getByText(/con Spec Kit, cómo llevo un prototipo a una app real/)).toBeInTheDocument();
    });

    it('shows no label over the photo or the stat cards', () => {
      const { container } = renderHomePage();
      expect(container.querySelector('#the-builder .chip')).toBeNull();
    });

    it('renders the Fz Sports company name as a new-tab link to fzsports.com', () => {
      renderHomePage();
      const link = screen.getByRole('link', { name: 'Fz Sports' });
      expect(link).toHaveAttribute('href', 'https://www.fzsports.com/');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('AC-4 — Featured Systems', () => {
    it('renders the OPEN_GITHUB link and all 5 project cards, with no tag over them', () => {
      renderHomePage();
      expect(screen.getByRole('link', { name: es.featuredSystems.githubLink })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.featuredSystems.now.title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.featuredSystems.specKitFinanzas.title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.featuredSystems.jFlow.title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.featuredSystems.superclean.title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: es.featuredSystems.me.title })).toBeInTheDocument();
      expect(document.querySelector('#featured-systems .chip')).toBeNull();
    });

    it('sizes the desktop treemap by weight (spec-kit-finanzas > now > j-flow > superclean > me)', () => {
      renderHomePage();
      const area = (title: string) => {
        const cell = screen.getByRole('heading', { name: title }).closest('.project-card-cell')! as HTMLElement;
        return (
          parseFloat(cell.style.getPropertyValue('--rect-width')) *
          parseFloat(cell.style.getPropertyValue('--rect-height'))
        );
      };
      expect(area(es.featuredSystems.specKitFinanzas.title)).toBeGreaterThan(area(es.featuredSystems.now.title));
      expect(area(es.featuredSystems.now.title)).toBeGreaterThan(area(es.featuredSystems.jFlow.title));
      expect(area(es.featuredSystems.jFlow.title)).toBeGreaterThan(area(es.featuredSystems.superclean.title));
      expect(area(es.featuredSystems.superclean.title)).toBeGreaterThan(area(es.featuredSystems.me.title));
    });

    it('renders each project hero image with its alt text (not the fallback glyph)', () => {
      renderHomePage();
      // Asserted against the imported asset rather than a literal path: the
      // images live in src/assets now so Vite fingerprints them, and the built
      // URL is not knowable here. Both widths are checked, since a missing
      // srcSmall would silently ship the 1376px file to every cell.
      const nowImg = screen.getByRole('img', { name: es.featuredSystems.now.imageAlt });
      expect(nowImg).toHaveAttribute('src', projectById('now').image!.src);
      const jFlowImg = screen.getByRole('img', { name: es.featuredSystems.jFlow.imageAlt });
      expect(jFlowImg).toHaveAttribute('src', projectById('jFlow').image!.src);
      expect(jFlowImg.getAttribute('srcset')).toContain(projectById('jFlow').image!.srcSmall);
      expect(screen.getByRole('img', { name: es.featuredSystems.specKitFinanzas.imageAlt })).toHaveAttribute(
        'src',
        projectById('specKitFinanzas').image!.src,
      );
      expect(screen.getByRole('img', { name: es.featuredSystems.superclean.imageAlt })).toHaveAttribute(
        'src',
        projectById('superclean').image!.src,
      );
    });

    it('each project card is a link to its own url, opening in a new tab', () => {
      renderHomePage();
      // Substring match: the card no longer carries an aria-label, so its
      // accessible name is the whole card content (title + description)
      // rather than just the title. That is the point of dropping it — the
      // name now contains every word the user can see (WCAG 2.5.3).
      const link = screen.getByRole('link', {
        name: new RegExp(es.featuredSystems.now.title),
      });
      expect(link).toHaveAttribute('href', 'https://youtu.be/utNbTEwnnLc');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('AC-5 — Connect', () => {
    it('renders the headline, subtitle, mailto cta and status microcopy', () => {
      renderHomePage();
      expect(screen.getByRole('heading', { name: es.connect.headline })).toBeInTheDocument();
      expect(screen.getByText(es.connect.subtitle)).toBeInTheDocument();
      expect(screen.queryByText(/Q\d/)).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: es.connect.email })).toHaveAttribute(
        'href',
        'mailto:connect@fierrojota.com',
      );
      expect(screen.getByText(es.connect.status)).toBeInTheDocument();
    });

    it('types the status line once it is fully on screen, then marks the section seen so its cursor blinks', () => {
      // Several sections observe now (12-motion-alive reveals); this test
      // drives the status line's observer, the one with threshold 1. Reduced
      // motion makes the typing end at once, so `data-seen` follows directly;
      // the typing itself is covered in TerminalText.test.tsx.
      let notify: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
      const observed: Element[] = [];
      const disconnect = vi.fn();
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }));
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          private isStatus: boolean;
          constructor(
            callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
            init?: IntersectionObserverInit,
          ) {
            this.isStatus = init?.threshold === 1;
            if (this.isStatus) notify = callback;
          }
          observe(el: Element) {
            if (this.isStatus) observed.push(el);
          }
          disconnect = () => {
            if (this.isStatus) disconnect();
          };
        },
      );
      try {
        const { container } = renderHomePage();
        const section = container.querySelector('#connect') as HTMLElement;
        expect(section).not.toHaveAttribute('data-seen');
        expect(observed).toEqual([screen.getByText(es.connect.status).closest('p')]);
        act(() => notify([{ isIntersecting: false }]));
        expect(section).not.toHaveAttribute('data-seen');
        act(() => notify([{ isIntersecting: true }]));
        expect(section).toHaveAttribute('data-seen');
        expect(disconnect).toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('renders the former Footer brand/year and GitHub/LinkedIn/Email links inside the Connect section', () => {
      renderHomePage();
      expect(
        screen.getByText(new RegExp(`fierrojota\\.com // ${new Date().getFullYear()}`)),
      ).toBeInTheDocument();
      const external = [
        [es.connect.footerGithub, 'https://github.com/fierrojota'],
        [es.connect.footerLinkedin, 'https://linkedin.com/in/fierrojota'],
        [es.connect.footerYoutube, 'https://www.youtube.com/@fierrojota'],
      ];
      for (const [name, href] of external) {
        const link = screen.getByRole('link', { name });
        expect(link).toHaveAttribute('href', href);
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      }
      const email = screen.getByRole('link', { name: es.connect.footerEmail });
      expect(email).toHaveAttribute('href', 'mailto:connect@fierrojota.com');
      expect(email).not.toHaveAttribute('target');
      const footerLinks = Array.from(
        document.querySelectorAll('.connect__footer-links a'),
        (a) => a.textContent,
      );
      expect(footerLinks).toEqual([
        es.connect.footerGithub,
        es.connect.footerLinkedin,
        es.connect.footerYoutube,
        es.connect.footerEmail,
      ]);
      expect(document.getElementById('connect')?.querySelector('footer')).toBeInTheDocument();
    });
  });

  describe('AC-9 — Accessibility baseline (landmark uniqueness)', () => {
    it('renders exactly one header/nav/main landmark', () => {
      renderHomePage();
      expect(screen.getAllByRole('banner')).toHaveLength(1);
      expect(screen.getAllByRole('navigation')).toHaveLength(1);
      expect(screen.getAllByRole('main')).toHaveLength(1);
    });

    it('has no contentinfo landmark — the only <footer> on the page is nested inside <main>/#connect, which (per the ARIA-in-HTML spec) downgrades its implicit role from contentinfo to generic', () => {
      renderHomePage();
      // ponytail: jsdom + @testing-library/dom's role computation (via aria-query)
      // does not model the HTML spec's "footer loses contentinfo when nested in
      // sectioning content/main" ancestor constraint — queryAllByRole('contentinfo')
      // still (incorrectly) matches a nested <footer> here. Asserting DOM structure
      // directly is the real regression guard: there is exactly one <footer>, and
      // it lives inside <main>, not as a top-level sibling (which is what would
      // restore a genuine contentinfo landmark in real browsers/axe).
      const footers = document.querySelectorAll('footer');
      expect(footers).toHaveLength(1);
      expect(footers[0].closest('main')).not.toBeNull();
    });
  });

  describe('AC-13 — Full-height section navigation', () => {
    it('applies section--snap to Builder, Featured Systems and Connect only', () => {
      renderHomePage();
      expect(document.getElementById('the-builder')).toHaveClass('section--snap');
      expect(document.getElementById('featured-systems')).toHaveClass('section--snap');
      expect(document.getElementById('connect')).toHaveClass('section--snap');
      expect(document.querySelector('main > .section:not(.section--snap)')).toBeInTheDocument();
    });
  });
});

describe('HomePage backdrops (13-parallax-glass AC-1)', () => {
  it('the four sections each carry one decorative backdrop', () => {
    const { container } = renderHomePage();
    for (const id of ['init', 'the-builder', 'featured-systems', 'connect']) {
      const backdrops = container.querySelectorAll(`#${id} > .backdrop`);
      expect(backdrops, id).toHaveLength(1);
      expect(backdrops[0]).toHaveAttribute('aria-hidden', 'true');
    }
  });
});
