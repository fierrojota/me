import nowTiny from '../assets/systems/now-344.webp';
import jFlowTiny from '../assets/systems/j-flow-344.webp';
import supercleanTiny from '../assets/systems/superclean-344.webp';
import meTiny from '../assets/systems/me-344.webp';
import specKitTiny from '../assets/systems/spec-kit-finanzas-344.webp';
import nowLarge from '../assets/systems/now.webp';
import nowSmall from '../assets/systems/now-688.webp';
import jFlowLarge from '../assets/systems/j-flow.webp';
import jFlowSmall from '../assets/systems/j-flow-688.webp';
import supercleanLarge from '../assets/systems/superclean.webp';
import supercleanSmall from '../assets/systems/superclean-688.webp';
import meLarge from '../assets/systems/me.webp';
import meSmall from '../assets/systems/me-688.webp';
import specKitLarge from '../assets/systems/spec-kit-finanzas.webp';
import specKitSmall from '../assets/systems/spec-kit-finanzas-688.webp';

export type Project = {
  id: string;
  title: string; // i18n key path
  description: string; // i18n key path
  imageAlt?: string; // i18n key path — present only when `image` is set
  weight: number;
  url: string; // the whole card navigates here
  image?: { src: string; srcSmall: string; srcTiny: string; width: number; height: number };
};

// Weights for five cards: spec-kit takes the full-height left column (~42% of
// the area); NOW and J-FLOW share the top row on the right, SUPERCLEAN and ME
// the bottom row. Found by an in-browser search so every card's text fits at
// 1024x768, 1280x720, 1440x900 and 1920x1080 (CONSTITUTION P5).
// Order: spec-kit > now > j-flow > superclean > me.
export const projects: Project[] = [
  {
    id: 'now',
    title: 'featuredSystems.now.title',
    description: 'featuredSystems.now.description',
    imageAlt: 'featuredSystems.now.imageAlt',
    weight: 700, // flagship skill, second cell in the desktop treemap
    url: 'https://youtu.be/utNbTEwnnLc', // the card is the video's thumbnail, so it opens the video
    image: { src: nowLarge, srcSmall: nowSmall, srcTiny: nowTiny, width: 1376, height: 768 },
  },
  {
    id: 'jFlow',
    title: 'featuredSystems.jFlow.title',
    description: 'featuredSystems.jFlow.description',
    imageAlt: 'featuredSystems.jFlow.imageAlt',
    weight: 550,
    url: 'https://github.com/fierrojota/j-flow',
    image: { src: jFlowLarge, srcSmall: jFlowSmall, srcTiny: jFlowTiny, width: 1376, height: 768 },
  },
  {
    id: 'specKitFinanzas',
    title: 'featuredSystems.specKitFinanzas.title',
    description: 'featuredSystems.specKitFinanzas.description',
    imageAlt: 'featuredSystems.specKitFinanzas.imageAlt',
    weight: 1600, // the repo behind the YouTube series; the biggest cell
    url: 'https://github.com/fierrojota/spec-kit-finanzas',
    image: { src: specKitLarge, srcSmall: specKitSmall, srcTiny: specKitTiny, width: 1376, height: 768 },
  },
  {
    id: 'superclean',
    title: 'featuredSystems.superclean.title',
    description: 'featuredSystems.superclean.description',
    imageAlt: 'featuredSystems.superclean.imageAlt',
    weight: 500,
    url: 'https://github.com/fierrojota/superclean',
    image: { src: supercleanLarge, srcSmall: supercleanSmall, srcTiny: supercleanTiny, width: 1376, height: 768 },
  },
  {
    id: 'me',
    title: 'featuredSystems.me.title',
    description: 'featuredSystems.me.description',
    imageAlt: 'featuredSystems.me.imageAlt',
    weight: 450,
    url: 'https://github.com/fierrojota/me',
    image: { src: meLarge, srcSmall: meSmall, srcTiny: meTiny, width: 1376, height: 768 },
  },
];
