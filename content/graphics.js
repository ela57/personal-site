export const graphics = {
  renderer: ['renderer', 'Flat-shaded icosahedron projected by the site’s Canvas renderer, with a wireframe overlay.'],
  thermal: ['thermal', 'Illustrative renderer meshes at three depths, mapped to seven flat ember heat bands; not Unity output.'],
  vol: ['volatility', 'Bundled SPY: 20-session close-to-close realised volatility versus next-session adjusted return, 5,468 pairs.'],
  strategy: ['strategy', 'SPY adjusted closes with 20- and 100-session moving averages and simulated next-close buy and sell fills.'],
  chess: ['chess', 'Verified Invite the rook puzzle: White to move and mate in two, drawn with the shared geometric chess pieces.'],
  poker: ['poker', 'Hero end-of-hand chip totals across 200 public poker-session hands, including losses; no private cards.'],
  'portfolio-manager': ['portfolio-manager', 'GTSF role schematic: two independent strategies, a Python controller, capital allocation, rebalancing and risk constraints.'],
  'chess-buddies': ['chess-buddies', 'Chess Buddies: more than 50 children, a six-person volunteer team, more than 60 events each school year, two schools.'],
};

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const projectCovers = {
  'led-pwm': {
    small: 'assets/projects/led-pwm/wokwi-cover-768.webp', smallWidth: 768,
    full: 'assets/projects/led-pwm/wokwi-cover.webp', width: 960, height: 600,
    alt: 'Wokwi simulation showing a Raspberry Pi Pico wired to a red LED and resistor.'
  }
};

function preview(id) {
  if (Object.hasOwn(projectCovers, id)) return projectCovers[id];
  if (!Object.hasOwn(graphics, id)) return;
  const [name, alt] = graphics[id];
  return { small: `assets/graphics/${name}-800.webp`, smallWidth: 800, full: `assets/graphics/${name}-1600.webp`, width: 1600, height: 1000, alt };
}

export function previewAssets(id) {
  const asset = preview(id);
  return asset ? [asset.small, asset.full] : [];
}

export function previewPicture(id, sizes = '(max-width: 899px) 100vw, 50vw', imageClass = '') {
  const asset = preview(id);
  if (!asset) return '';
  const { small, smallWidth, full, width, height, alt } = asset;
  return `<picture class="project-preview"><source type="image/webp" srcset="/${small} ${smallWidth}w, /${full} ${width}w" sizes="${escape(sizes)}"><img src="/${small}" width="${width}" height="${height}" alt="${escape(alt)}"${imageClass ? ` class="${imageClass}"` : ''} loading="lazy" decoding="async"></picture>`;
}
