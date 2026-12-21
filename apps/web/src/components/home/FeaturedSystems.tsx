import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProjectCard } from './ProjectCard';
import { Section } from './Section';
import { TerminalText } from './TerminalText';
import { useReveal } from '../../hooks/useReveal';
import { projects } from '../../data/projects';
import { treemap } from '../../lib/treemap';

// Card entrance delays by size rank, biggest first (12-motion-alive AC-2). The
// gaps shrink (90, 70, 60, 50ms) so the group reads as one wave, not a queue;
// the last card ends at 470 + 400 = 870ms, inside the section's 900ms.
const CARD_DELAYS_MS = [200, 290, 360, 420, 470];
const sizeRank = projects.map(
  (project, i) =>
    projects.filter((other, j) => other.weight > project.weight || (other.weight === project.weight && j < i)).length,
);

// Below 1024px the cards stack in two columns that run several screens long,
// so a section-wide wave would finish before the lower rows are scrolled to.
// There each card reveals on its own as it reaches the viewport; the right
// column trails by 60ms so a row still reads as one beat. At desktop sizes the
// whole grid is on screen at once and the section's wave (above) drives it.
function CardCell({ index, style, href, children }: { index: number; style: CSSProperties; href: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const phase = useReveal(ref);
  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      // No aria-label: it was set to the title alone, which overrode the
      // card's visible text and left the accessible name ("AURA") not
      // containing what a user actually reads ("[ PRODUCT ] AURA Master
      // Your Soul — ..."). That breaks WCAG 2.5.3 Label in Name: someone
      // using voice control who says a phrase they can see would not
      // activate the link. Letting the name derive from the content is
      // more verbose but correct.
      className="project-card-cell reveal"
      data-card={phase}
      style={{ ...style, '--card-delay': `${(index % 2) * 60}ms` } as CSSProperties}
    >
      {children}
    </a>
  );
}

export function FeaturedSystems() {
  const { t } = useTranslation('home');
  const rects = treemap(projects); // cheap for single-digit N — no memoization needed
  const ref = useRef<HTMLElement>(null);
  const phase = useReveal(ref);

  return (
    <Section id="featured-systems" className="featured-systems section--snap" ref={ref} reveal={phase} backdrop>
      <div className="featured-systems__heading">
        <div>
          <h2 className="text-headline-lg reveal reveal--lead">
            <TerminalText text={t('featuredSystems.heading')} mode="decode" play={phase === 'play'} />
          </h2>
          <p className="text-body-md reveal reveal--support">{t('featuredSystems.subcopy')}</p>
        </div>
        <a href="https://github.com/fierrojota" className="featured-systems__github text-label-md reveal reveal--support">
          {t('featuredSystems.githubLink')}
        </a>
      </div>
      <div className="grid featured-systems__grid">
        {projects.map((project, index) => (
          <CardCell
            key={project.id}
            index={index}
            href={project.url}
            style={
              {
                '--reveal-delay': `${CARD_DELAYS_MS[sizeRank[index]] ?? CARD_DELAYS_MS[CARD_DELAYS_MS.length - 1]}ms`,
                '--rect-top': `${rects[index].top}%`,
                '--rect-left': `${rects[index].left}%`,
                '--rect-width': `${rects[index].width}%`,
                '--rect-height': `${rects[index].height}%`,
              } as CSSProperties
            }
          >
            <ProjectCard
              title={t(project.title)}
              description={t(project.description)}
              image={
                project.image && project.imageAlt
                  ? { ...project.image, alt: t(project.imageAlt) }
                  : undefined
              }
              /* The cell's width is decided by the treemap, not by a fixed
                 column, so a single `sizes` for every card made the browser
                 request the same width for a 211px cell and a 616px one.
                 Passing the real percentage lets it pick per card. Desktop is
                 capped by container-max (1280px), hence the px form. */
              imageSizes={`(max-width: 819px) 92vw, (max-width: 1279px) ${rects[index].width}vw, ${Math.round(rects[index].width * 12.8)}px`}
            />
          </CardCell>
        ))}
      </div>
    </Section>
  );
}
