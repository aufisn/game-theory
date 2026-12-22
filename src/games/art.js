// Soft background drawings for the home cards (01-app-wide.md, 9.1). Simple
// original line art, one per game, drawn in currentColor on a 200 x 200 box.
// The card shows them at low opacity so the text on top stays easy to read.
// A calm hue per game for the card's soft tint (0-360). Neighbours on the
// home grid get clearly different hues.
export const HUE = {
  'prisoners-dilemma': 215,
  'rubinstein-bargaining': 35,
  ultimatum: 180,
  chicken: 5,
  'dollar-auction': 145,
  'winners-curse': 270,
  'stag-hunt': 50,
  commons: 100,
  'focal-points': 330,
  hotelling: 195,
  'bridge-toll': 300,
  'oasis-auction': 45,
  'trade-dont-split': 160,
  'design-the-contract': 250,
  'penalty-kicks': 120,
  centipede: 20,
};

export const ART = {
  // Two cells side by side, each with bars.
  'prisoners-dilemma': `<rect x="18" y="50" width="72" height="110" rx="10"/><rect x="110" y="50" width="72" height="110" rx="10"/>
    <path d="M38 50v110M54 50v110M70 50v110M130 50v110M146 50v110M162 50v110"/><path d="M18 88h72M110 88h72"/>`,
  // A pie with a slice taken out, and the slice beside it.
  'rubinstein-bargaining': `<path d="M100 105 L100 40 A65 65 0 1 0 156 72 Z"/><path d="M112 92 L112 28 A65 65 0 0 1 168 60 Z"/>
    <path d="M100 105 L60 150M100 105 L140 152"/>`,
  // Two stacks of coins, one tall and one short: an uneven split.
  ultimatum: `<g><ellipse cx="62" cy="160" rx="34" ry="10"/><ellipse cx="62" cy="140" rx="34" ry="10"/><ellipse cx="62" cy="120" rx="34" ry="10"/>
    <ellipse cx="62" cy="100" rx="34" ry="10"/><ellipse cx="62" cy="80" rx="34" ry="10"/><ellipse cx="62" cy="60" rx="34" ry="10"/></g>
    <g><ellipse cx="146" cy="160" rx="34" ry="10"/><ellipse cx="146" cy="140" rx="34" ry="10"/></g><path d="M104 30v150" stroke-dasharray="6 8"/>`,
  // Two cars heading at each other along a road.
  chicken: `<path d="M10 150h180" /><path d="M14 175h172" stroke-dasharray="14 12"/>
    <path d="M18 138v-18l14-16h32l14 16h6v18z"/><circle cx="36" cy="140" r="9"/><circle cx="70" cy="140" r="9"/>
    <path d="M182 138v-18l-14-16h-32l-14 16h-6v18z"/><circle cx="164" cy="140" r="9"/><circle cx="130" cy="140" r="9"/>
    <path d="M96 112l8 8M104 112l-8 8"/>`,
  // A banknote and an auction hammer.
  'dollar-auction': `<rect x="20" y="96" width="120" height="70" rx="8"/><circle cx="80" cy="131" r="20"/><path d="M80 118v26M74 124h10a4 4 0 0 1 0 8h-8a4 4 0 0 0 0 8h10"/>
    <path d="M124 62l34-34 18 18-34 34z"/><path d="M150 54l36 36"/><path d="M168 72l14 14" stroke-width="8"/>`,
  // A closed box with a question mark: you can't see what's inside.
  'winners-curse': `<path d="M40 80l60-28 60 28v76l-60 28-60-28z"/><path d="M40 80l60 28 60-28M100 108v76"/>
    <path d="M86 30a14 14 0 1 1 20 12c-4 3-6 6-6 10"/><circle cx="100" cy="62" r="1.5"/>`,
  // A stag's head with antlers, and a small hare to one side.
  'stag-hunt': `<path d="M84 96c0 26 6 44 16 52 10-8 16-26 16-52z"/><path d="M84 98l-14-8M116 98l14-8"/>
    <path d="M90 92C78 70 66 56 46 46M68 64L58 40M58 54L34 50M110 92c12-22 24-36 44-46M132 64l10-24M142 54l24-4"/>
    <ellipse cx="160" cy="168" rx="16" ry="11"/><circle cx="174" cy="156" r="7"/><path d="M172 150l-4-18M178 150l4-17"/>`,
  // A field with a few trees and a pond.
  commons: `<path d="M10 150c40-16 140-16 180 0"/><ellipse cx="128" cy="172" rx="40" ry="10"/>
    <path d="M50 140V112M50 112l-18 0 18-34 18 34z"/><path d="M90 136V116M90 116l-14 0 14-26 14 26z"/><path d="M160 140V114M160 114l-16 0 16-30 16 30z"/>`,
  // A target: the spot that stands out.
  'focal-points': `<circle cx="100" cy="100" r="74"/><circle cx="100" cy="100" r="50"/><circle cx="100" cy="100" r="26"/><circle cx="100" cy="100" r="6"/>
    <path d="M150 50l-38 38M150 50h-16M150 50v16"/>`,
  // A beach with two umbrellas close to the middle.
  hotelling: `<path d="M10 160h180"/><path d="M14 176h172" stroke-dasharray="4 10"/>
    <path d="M70 160V96M44 96a26 20 0 0 1 52 0z"/><path d="M130 160V96M104 96a26 20 0 0 1 52 0z"/>
    <path d="M100 150v10"/>`,
  // An arched bridge over water, with a toll barrier at one end.
  'bridge-toll': `<path d="M10 104h180"/><path d="M34 104a66 52 0 0 1 132 0"/><path d="M60 104v-22M100 104V54M140 104v-22"/>
    <path d="M22 146c14-8 24 8 38 0s24 8 38 0 24 8 38 0 24 8 38 0"/><rect x="164" y="64" width="22" height="40" rx="4"/><path d="M164 80h-36"/>`,
  // A palm tree over a small pool, between dunes.
  'oasis-auction': `<path d="M8 164c34-28 74-28 104-4 24-18 56-20 80-4"/><ellipse cx="104" cy="170" rx="34" ry="7"/>
    <path d="M100 160c6-30 4-62-4-86"/><path d="M96 74c-18-12-40-8-52 6M96 74c-8-20-28-30-46-28M96 74c20-14 42-10 54 4M96 74c12-20 34-26 50-22"/>`,
  // Two arrows swapping a water drop for a sheaf of grass.
  'trade-dont-split': `<path d="M44 76h112M140 60l16 16-16 16"/><path d="M156 128H44M60 112l-16 16 16 16"/>
    <path d="M24 64c0 10 6 16 12 16s12-6 12-16c0-8-12-22-12-22s-12 14-12 22z"/><path d="M164 150v-26M164 150l-10-22M164 150l10-22"/>`,
  // A signed contract beside a mountain peak.
  'design-the-contract': `<rect x="26" y="34" width="86" height="120" rx="8"/><path d="M42 60h54M42 78h54M42 96h36"/><path d="M42 132c8-10 14 6 22-4s12 4 20-2"/>
    <path d="M118 168l26-52 14 20 12-16 24 48z"/><path d="M144 116l6 14 8-6"/>`,
  'penalty-kicks': `<path d="M24 150V58h152v92"/><path d="M24 58l22 22h108l22-22M46 80v70M154 80v70"/><path d="M60 104h80M60 128h80"/>
    <circle cx="100" cy="170" r="12"/><path d="M128 66c12 10 18 24 16 40"/>`,
  centipede: `<circle cx="40" cy="150" r="8"/><circle cx="68" cy="136" r="12"/><circle cx="100" cy="118" r="16"/><circle cx="138" cy="94" r="20"/><circle cx="176" cy="64" r="24"/>
    <path d="M24 176h160"/>`,
};

// Vertical nudges that bring each drawing's middle to the middle of the
// 200x200 box, so it sits centred in the card.
const NUDGE_Y = {
  'rubinstein-bargaining': 10,
  chicken: -44,
  'stag-hunt': -10,
  commons: -30,
  hotelling: -26,
};

/** The drawing for a game as an SVG string, or '' if it has none. */
export function artSvg(id, cls = 'tile-art') {
  const a = ART[id];
  if (!a) return '';
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${NUDGE_Y[id] ? `<g transform="translate(0 ${NUDGE_Y[id]})">${a}</g>` : a}</svg>`;
}
