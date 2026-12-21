import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Backdrop } from './Backdrop';
import { Section } from './Section';

describe('Backdrop (13-parallax-glass)', () => {
  it('renders three empty layers hidden from assistive tech', () => {
    const { container } = render(<Backdrop />);
    const backdrop = container.querySelector('.backdrop')!;
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    const layers = backdrop.querySelectorAll('.backdrop__layer');
    expect(layers).toHaveLength(3);
    layers.forEach((layer) => expect(layer).toBeEmptyDOMElement());
  });

  it('Section draws it only when asked, before the content', () => {
    const { container, rerender } = render(<Section id="a">content</Section>);
    expect(container.querySelector('.backdrop')).toBeNull();

    rerender(
      <Section id="a" backdrop>
        content
      </Section>,
    );
    const section = container.querySelector('section')!;
    expect(section.firstElementChild).toHaveClass('backdrop');
    expect(section.lastElementChild).toHaveClass('container-max');
  });
});
