import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Nav } from './Nav';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
];

describe('Nav', () => {
  it('renders brand, links, and optional cta', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} cta={<button>Get in touch</button>} />
      </MemoryRouter>,
    );
    expect(screen.getByText('me')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();
    expect(screen.getByText('Get in touch')).toBeInTheDocument();
  });

  it('marks the link matching activeTo with aria-current="page", and no other', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} activeTo="/work" />
      </MemoryRouter>,
    );
    expect(screen.getByText('Work')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Home')).not.toHaveAttribute('aria-current');
  });

  it('places the indicator without a transition first, and enables the transition on the next frame', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} activeTo="/work" />
      </MemoryRouter>,
    );
    const indicator = container.querySelector('.nav__indicator')!;
    // First placement must not animate (11-motion AC-7).
    expect(indicator).not.toHaveClass('nav__indicator--ready');
    await waitFor(() => expect(indicator).toHaveClass('nav__indicator--ready'));
  });

  it('keeps the transition off while there is no active link to place it under', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} />
      </MemoryRouter>,
    );
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    expect(container.querySelector('.nav__indicator')).not.toHaveClass('nav__indicator--ready');
  });

  it('renders the mobile disclosure closed by default and opens it on toggle click', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} menuLabel="Menu" />
      </MemoryRouter>,
    );
    const details = container.querySelector('details.nav__disclosure')!;
    expect(details).not.toHaveAttribute('open');
    // By label, not by role: <summary> gets its implicit button role from
    // HTML-AAM, which jsdom does not map. Real browsers expose it along with
    // aria-expanded — which is precisely what an explicit role="button"
    // would have suppressed.
    fireEvent.click(screen.getByLabelText('Menu'));
    expect(details).toHaveAttribute('open');
  });

  function renderOpenMenu() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} menuLabel="Menu" />
      </MemoryRouter>,
    );
    const details = container.querySelector<HTMLDetailsElement>('details.nav__disclosure')!;
    details.open = true;
    return details;
  }

  it('closes the open disclosure when a nav link is clicked', () => {
    const details = renderOpenMenu();
    fireEvent.click(screen.getByText('Work'));
    expect(details).not.toHaveAttribute('open');
  });

  it('closes the open disclosure on Escape and returns focus to the toggle', () => {
    const details = renderOpenMenu();
    screen.getByText('Work').focus();
    fireEvent.keyDown(screen.getByText('Work'), { key: 'Escape' });
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByLabelText('Menu')).toHaveFocus();
  });

  it('ignores Escape while the disclosure is closed', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Nav brand="me" links={links} menuLabel="Menu" />
      </MemoryRouter>,
    );
    const home = screen.getByText('Home');
    home.focus();
    fireEvent.keyDown(home, { key: 'Escape' });
    expect(home).toHaveFocus();
  });
});
