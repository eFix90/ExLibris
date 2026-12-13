import type { SpineFont, SpineStyle, SpineTexture } from '../types/models';

export const CURATED_SPINE_PALETTES: Array<{
  bg: string;
  accent: string;
  text: string;
}> = [
  { bg: '#264653', accent: '#E9C46A', text: '#F7F3EA' },
  { bg: '#8B3A3A', accent: '#F2CC8F', text: '#FFF8F0' },
  { bg: '#3D5A45', accent: '#D9AE5F', text: '#F4F7F2' },
  { bg: '#C26D4A', accent: '#F9E6C4', text: '#FFF9F4' },
  { bg: '#3A3256', accent: '#E5B8F4', text: '#F7F2FA' },
  { bg: '#D6A44B', accent: '#3B2814', text: '#241709' },
  { bg: '#5B4636', accent: '#E4C59E', text: '#FBF4EC' },
  { bg: '#1F3A52', accent: '#A8DADC', text: '#F1FAEE' },
  { bg: '#7A4964', accent: '#F7D6E0', text: '#FFF5F8' },
  { bg: '#4E6B66', accent: '#E9D8A6', text: '#F7FAF9' },
  { bg: '#B24C3C', accent: '#FCE8D5', text: '#FFF7F2' },
  { bg: '#E6D8C3', accent: '#7F4F24', text: '#2E1E12' },
  { bg: '#2C2A29', accent: '#D4A373', text: '#F4EDE4' },
  { bg: '#6C7A58', accent: '#F2E8CF', text: '#FAF8F2' },
  { bg: '#485696', accent: '#F9C784', text: '#F6F7FC' },
  { bg: '#9C6644', accent: '#EDE0D4', text: '#FFF8F0' },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Generates a natural-looking procedural book spine from factual metadata
 */
export function generateProceduralSpine(seed: string, pageCount = 300, categories: string[] = []): SpineStyle {
  const h = hashString(seed);
  const palette = CURATED_SPINE_PALETTES[h % CURATED_SPINE_PALETTES.length];

  const catStr = categories.join(' ').toLowerCase();
  let texture: SpineTexture = 'matte';
  let font: SpineFont = 'serif';
  let goldBands = false;

  if (catStr.includes('classic') || catStr.includes('klassik') || catStr.includes('history') || catStr.includes('geschichte')) {
    texture = 'leather';
    font = 'classic';
    goldBands = true;
  } else if (catStr.includes('fantasy') || catStr.includes('fiction') || catStr.includes('roman')) {
    texture = h % 3 === 0 ? 'linen' : h % 3 === 1 ? 'vintage' : 'matte';
    font = h % 2 === 0 ? 'display' : 'serif';
    goldBands = h % 4 === 0;
  } else if (catStr.includes('science') || catStr.includes('tech') || catStr.includes('sachbuch')) {
    texture = 'glossy';
    font = 'sans';
  } else {
    const textures: SpineTexture[] = ['matte', 'linen', 'vintage', 'leather', 'glossy'];
    const fonts: SpineFont[] = ['serif', 'sans', 'display', 'classic'];
    texture = textures[h % textures.length];
    font = fonts[(h >> 3) % fonts.length];
    goldBands = texture === 'leather' || h % 7 === 0;
  }

  // Slight organic height & tilt variation so the shelf feels handcrafted
  const heightFactor = 0.88 + ((h % 21) / 100); // 0.88 .. 1.08
  const thicknessFactor = pageCount > 550 ? 1.15 : pageCount < 160 ? 0.88 : 1.0;
  const tilt = (h % 11 === 0) ? -1.4 : (h % 13 === 0) ? 1.2 : 0;

  return {
    backgroundColor: palette.bg,
    accentColor: palette.accent,
    textColor: palette.text,
    texture,
    font,
    thicknessFactor,
    heightFactor,
    badge: 'none',
    goldBands,
    tilt,
  };
}

/**
 * Computes pixel width of a book spine based on page count & shelf density
 */
export function computeSpineWidth(
  pageCount: number,
  thicknessFactor: number,
  shelfType: 'cozy' | 'classic' | 'library'
): number {
  const clampedPages = Math.max(80, Math.min(1100, pageCount || 280));
  const normalized = (clampedPages - 80) / 1020; // 0 .. 1

  if (shelfType === 'cozy') {
    const base = 38 + normalized * 30;
    return Math.round(Math.max(34, Math.min(76, base * thicknessFactor)));
  }
  if (shelfType === 'classic') {
    const base = 28 + normalized * 24;
    return Math.round(Math.max(25, Math.min(58, base * thicknessFactor)));
  }
  // library (compact for hundreds of books)
  const base = 19 + normalized * 15;
  return Math.round(Math.max(17, Math.min(38, base * thicknessFactor)));
}

export function computeSpineHeight(
  heightFactor: number,
  shelfType: 'cozy' | 'classic' | 'library'
): number {
  const base = shelfType === 'cozy' ? 215 : shelfType === 'classic' ? 176 : 132;
  return Math.round(base * heightFactor);
}

export function getSpineFontFamily(font: SpineFont): string {
  switch (font) {
    case 'serif':
      return "'Merriweather', Georgia, serif";
    case 'display':
      return "'Playfair Display', Georgia, serif";
    case 'classic':
      return "'Fraunces', Georgia, serif";
    case 'sans':
    default:
      return "'Plus Jakarta Sans', system-ui, sans-serif";
  }
}

/**
 * Extracts a harmonious dominant color from a cover image URL if CORS allows it.
 * Falls back gracefully to null if blocked.
 */
export async function extractColorFromCover(coverUrl?: string): Promise<{
  bg: string;
  text: string;
  accent: string;
} | null> {
  if (!coverUrl) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, 16, 24);
        const data = ctx.getImageData(0, 0, 16, 24).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const alpha = data[i + 3];
          if (alpha < 128) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        if (count === 0) {
          resolve(null);
          return;
        }
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);

        const toHex = (n: number) => n.toString(16).padStart(2, '0');
        const bg = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const text = luminance > 0.58 ? '#231A14' : '#FAF6F0';
        const accent = luminance > 0.58 ? '#7F4F24' : '#E9C46A';
        resolve({ bg, text, accent });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = coverUrl;
  });
}
