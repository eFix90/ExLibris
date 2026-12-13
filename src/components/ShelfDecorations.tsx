import React from 'react';
import type { DecorationKind } from '../types/models';

export type DecorationCategory = 'plants' | 'cozy' | 'creatures' | 'objects';

export const DECORATION_CATALOG: Array<{
  kind: DecorationKind;
  category: DecorationCategory;
}> = [
  // Plants
  { kind: 'pothos', category: 'plants' },
  { kind: 'monstera', category: 'plants' },
  { kind: 'cactus', category: 'plants' },
  { kind: 'bonsai', category: 'plants' },
  { kind: 'succulent', category: 'plants' },
  { kind: 'flowerVase', category: 'plants' },
  // Cozy & Lights
  { kind: 'candle', category: 'cozy' },
  { kind: 'lamp', category: 'cozy' },
  { kind: 'mug', category: 'cozy' },
  { kind: 'teapot', category: 'cozy' },
  { kind: 'vinyl', category: 'cozy' },
  { kind: 'snowglobe', category: 'cozy' },
  { kind: 'crystal', category: 'cozy' },
  // Creatures & Figures
  { kind: 'cat', category: 'creatures' },
  { kind: 'fox', category: 'creatures' },
  { kind: 'owl', category: 'creatures' },
  { kind: 'dragon', category: 'creatures' },
  // Book & Desk Objects
  { kind: 'stackedBooks', category: 'objects' },
  { kind: 'bookendBrass', category: 'objects' },
  { kind: 'globe', category: 'objects' },
  { kind: 'hourglass', category: 'objects' },
  { kind: 'frame', category: 'objects' },
  { kind: 'glasses', category: 'objects' },
  { kind: 'quill', category: 'objects' },
  { kind: 'camera', category: 'objects' },
  { kind: 'compass', category: 'objects' },
];

/**
 * Realistic base dimensions (in px for a classic ~176px tall bookshelf)
 * so tall plants & lamps tower over small candles, mugs, and reading glasses.
 */
export const REALISTIC_DIMENSIONS: Record<DecorationKind, { w: number; h: number }> = {
  // Tall / Large items
  lamp: { w: 78, h: 128 },
  monstera: { w: 84, h: 124 },
  flowerVase: { w: 66, h: 114 },
  pothos: { w: 74, h: 108 },
  bonsai: { w: 88, h: 102 },
  globe: { w: 72, h: 98 },
  cat: { w: 68, h: 94 },
  // Medium items
  vinyl: { w: 76, h: 86 },
  dragon: { w: 74, h: 84 },
  owl: { w: 62, h: 82 },
  fox: { w: 68, h: 80 },
  frame: { w: 62, h: 78 },
  cactus: { w: 54, h: 78 },
  bookendBrass: { w: 38, h: 78 },
  hourglass: { w: 48, h: 76 },
  quill: { w: 58, h: 72 },
  teapot: { w: 68, h: 66 },
  stackedBooks: { w: 84, h: 62 },
  // Small / Petite items
  snowglobe: { w: 50, h: 58 },
  crystal: { w: 48, h: 56 },
  candle: { w: 42, h: 54 },
  camera: { w: 58, h: 50 },
  succulent: { w: 44, h: 48 },
  mug: { w: 44, h: 48 },
  compass: { w: 42, h: 44 },
  glasses: { w: 50, h: 34 },
};

interface DecorationProps {
  kind: DecorationKind;
  scale?: number;
  /** When true (default), renders with realistic shelf proportions; false fits uniformly in UI trays */
  realistic?: boolean;
}

export const ShelfDecorationItem: React.FC<DecorationProps> = ({
  kind,
  scale = 1,
  realistic = true,
}) => {
  const base = REALISTIC_DIMENSIONS[kind];
  const w = realistic ? Math.round(base.w * scale) : Math.round(48 * scale);
  const h = realistic ? Math.round(base.h * scale) : Math.round(56 * scale);

  const renderSvg = () => {
    switch (kind) {
      case 'pothos':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M14 44h28l-4 24H18l-4-24z" fill="#C46B48" />
            <rect x="11" y="38" width="34" height="7" rx="3.5" fill="#D87D58" />
            <path d="M28 38C22 24 10 22 8 12c10 0 18 8 20 26z" fill="#4C7C59" />
            <path d="M28 38C34 22 46 20 48 10c-10 0-18 10-20 28z" fill="#3B6947" />
            <path d="M28 38c0-14-4-24 2-32 6 8 6 20-2 32z" fill="#63966F" />
            <path d="M16 42c-8 6-9 18-4 26" stroke="#3B6947" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="9" cy="54" rx="4.5" ry="3" transform="rotate(-25 9 54)" fill="#588B65" />
            <ellipse cx="13" cy="64" rx="4" ry="2.6" transform="rotate(20 13 64)" fill="#4C7C59" />
          </svg>
        );
      case 'cactus':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M16 48h24l-3 20H19l-3-20z" fill="#D59B72" />
            <rect x="14" y="43" width="28" height="6" rx="3" fill="#E3AD86" />
            <rect x="22" y="14" width="12" height="30" rx="6" fill="#4A7C59" />
            <path d="M22 28h-6a4 4 0 01-4-4v-5a3 3 0 016 0v3h4" fill="#3E6B4B" />
            <path d="M34 24h6a4 4 0 004-4v-4a3 3 0 00-6 0v2h-4" fill="#5A8F69" />
            <circle cx="28" cy="12" r="3.5" fill="#F29E4C" />
          </svg>
        );
      case 'monstera':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M16 47h24l-3 21H19l-3-21z" fill="#EAE2D6" />
            <path d="M28 47V22" stroke="#2D5A3E" strokeWidth="2.5" />
            <path d="M28 44L14 26" stroke="#2D5A3E" strokeWidth="2" />
            <path d="M28 44L42 26" stroke="#2D5A3E" strokeWidth="2" />
            <ellipse cx="28" cy="18" rx="11" ry="12" fill="#3B7A57" />
            <ellipse cx="14" cy="26" rx="8" ry="9" transform="rotate(-20 14 26)" fill="#2F6647" />
            <ellipse cx="42" cy="26" rx="8" ry="9" transform="rotate(20 42 26)" fill="#4A8B66" />
          </svg>
        );
      case 'bonsai':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="10" y="54" width="36" height="12" rx="4" fill="#3E4C59" />
            <rect x="14" y="65" width="7" height="3" rx="1.5" fill="#2A3540" />
            <rect x="35" y="65" width="7" height="3" rx="1.5" fill="#2A3540" />
            <path d="M28 54c0-10-8-14-6-22 2-6 10-8 12-14" stroke="#6E4731" strokeWidth="5" strokeLinecap="round" />
            <path d="M23 38c-6-2-9-4-11-8" stroke="#6E4731" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="34" cy="17" rx="13" ry="8" fill="#4C7C59" />
            <ellipse cx="14" cy="28" rx="10" ry="6.5" fill="#3B6947" />
            <ellipse cx="28" cy="24" rx="9" ry="5.5" fill="#63966F" />
          </svg>
        );
      case 'succulent':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="14" y="47" width="28" height="21" rx="8" fill="#E6CCB2" />
            <circle cx="22" cy="57" r="2" fill="#B08968" />
            <circle cx="34" cy="57" r="2" fill="#B08968" />
            <path d="M28 47c-12 0-18-7-14-15 6 2 11 7 14 15z" fill="#6B9080" />
            <path d="M28 47c12 0 18-7 14-15-6 2-11 7-14 15z" fill="#588170" />
            <path d="M28 47c-7-5-10-15-3-22 4 6 5 14 3 22z" fill="#84A98C" />
            <path d="M28 47c7-5 10-15 3-22-4 6-5 14-3 22z" fill="#749C7D" />
            <path d="M28 45c-4-7-2-15 0-20 2 5 4 13 0 20z" fill="#A4C3B2" />
          </svg>
        );
      case 'flowerVase':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M22 38h12l4 24a6 6 0 01-6 6H24a6 6 0 01-6-6l4-24z" fill="#D8E2DC" stroke="#B5C4BC" strokeWidth="1.5" />
            <path d="M28 38V16M25 38L16 20M31 38L40 22" stroke="#4C7C59" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="28" cy="14" r="6" fill="#E5989B" />
            <circle cx="28" cy="14" r="2.2" fill="#FFE8A3" />
            <circle cx="15" cy="19" r="5" fill="#F4A261" />
            <circle cx="15" cy="19" r="1.8" fill="#FFF3D1" />
            <circle cx="41" cy="21" r="5" fill="#B5838D" />
            <circle cx="41" cy="21" r="1.8" fill="#FFE8A3" />
          </svg>
        );
      case 'candle':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <circle cx="28" cy="22" r="14" fill="#FFD166" fillOpacity="0.28" />
            <path d="M28 11c4 6 5 10 0 13-5-3-4-7 0-13z" fill="#F4A261" />
            <path d="M28 15c2 3 2.5 5 0 7-2.5-2-2-4 0-7z" fill="#FFE8A3" />
            <rect x="15" y="29" width="26" height="39" rx="6" fill="#F6EFE6" stroke="#C5B4A2" strokeWidth="2" />
            <rect x="17" y="37" width="22" height="29" rx="4" fill="#EAD7C1" />
            <rect x="20" y="44" width="16" height="12" rx="3" fill="#FFFDF9" />
            <line x1="23" y1="49" x2="33" y2="49" stroke="#9B8370" strokeWidth="1.5" />
            <line x1="25" y1="53" x2="31" y2="53" stroke="#9B8370" strokeWidth="1.2" />
          </svg>
        );
      case 'mug':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M20 26c-2-5 2-7 0-12" stroke="#C7B8A8" strokeWidth="2" strokeLinecap="round" />
            <path d="M30 24c-2-5 2-7 0-12" stroke="#C7B8A8" strokeWidth="2" strokeLinecap="round" />
            <path d="M40 42h5a6 6 0 010 12h-5" stroke="#B85C38" strokeWidth="4" strokeLinecap="round" />
            <rect x="12" y="34" width="28" height="34" rx="8" fill="#B85C38" />
            <ellipse cx="26" cy="36" rx="11" ry="3" fill="#4A2C2A" />
            <circle cx="26" cy="51" r="5" fill="#F6EFE6" fillOpacity="0.85" />
          </svg>
        );
      case 'teapot':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M13 46c-5-2-7-7-5-11 2 1 4 3 6 4" stroke="#5D7B6F" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M41 42c6 0 8 5 7 10s-4 8-8 7" stroke="#5D7B6F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <ellipse cx="27" cy="51" rx="15" ry="15" fill="#5D7B6F" />
            <rect x="18" y="34" width="18" height="5" rx="2.5" fill="#466156" />
            <circle cx="27" cy="31" r="3.5" fill="#E9C46A" />
            <path d="M18 52h18" stroke="#E9C46A" strokeWidth="2" strokeDasharray="3 3" />
          </svg>
        );
      case 'lamp':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <ellipse cx="28" cy="36" rx="18" ry="12" fill="#FFE39F" fillOpacity="0.32" />
            <rect x="18" y="62" width="20" height="6" rx="3" fill="#C9942A" />
            <rect x="26" y="36" width="4" height="27" fill="#D9A844" />
            <path d="M12 36L19 14h18l7 22H12z" fill="#F2DEC0" stroke="#C9942A" strokeWidth="2" />
          </svg>
        );
      case 'vinyl':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <circle cx="32" cy="44" r="19" fill="#232226" />
            <circle cx="32" cy="44" r="13" stroke="#3D3B42" strokeWidth="1.2" />
            <circle cx="32" cy="44" r="7" fill="#D96B43" />
            <circle cx="32" cy="44" r="2" fill="#F6EFE6" />
            <rect x="6" y="28" width="26" height="39" rx="3" fill="#E9C46A" stroke="#C49A3E" strokeWidth="1.5" />
            <circle cx="19" cy="44" r="7" fill="#264653" />
            <rect x="11" y="55" width="16" height="3" rx="1.5" fill="#264653" />
          </svg>
        );
      case 'snowglobe':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M14 57h28l-3 11H17l-3-11z" fill="#754C32" />
            <circle cx="28" cy="39" r="19" fill="#CFE8F7" fillOpacity="0.82" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M14 49c6-3 22-3 28 0a18 18 0 01-28 0z" fill="#FFFFFF" />
            <path d="M28 28l-7 16h14l-7-16z" fill="#3B6947" />
            <circle cx="20" cy="31" r="1.5" fill="#FFFFFF" />
            <circle cx="36" cy="33" r="1.5" fill="#FFFFFF" />
            <circle cx="33" cy="25" r="1.2" fill="#FFFFFF" />
            <circle cx="22" cy="39" r="1.2" fill="#FFFFFF" />
          </svg>
        );
      case 'crystal':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <polygon points="28,12 37,26 35,66 21,66 19,26" fill="#8E6BAF" />
            <polygon points="28,12 37,26 28,66" fill="#A987CC" />
            <polygon points="15,32 22,40 21,66 11,66 10,44" fill="#6C4B8E" />
            <polygon points="41,30 47,42 45,66 35,66 36,40" fill="#B899D9" />
            <circle cx="28" cy="20" r="2" fill="#FFFFFF" fillOpacity="0.8" />
          </svg>
        );
      case 'cat':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M42 62c6-4 7-14 2-18" stroke="#3A312C" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="28" cy="52" rx="14" ry="16" fill="#3A312C" />
            <circle cx="28" cy="31" r="11" fill="#3A312C" />
            <path d="M18 25l2-11 8 6z" fill="#3A312C" />
            <path d="M38 25l-2-11-8 6z" fill="#3A312C" />
            <circle cx="24" cy="30" r="1.8" fill="#F6D55C" />
            <circle cx="32" cy="30" r="1.8" fill="#F6D55C" />
            <path d="M26.5 34h3l-1.5 1.8z" fill="#E9A6A6" />
          </svg>
        );
      case 'fox':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M40 60c8-2 10-12 4-17" stroke="#D96B38" strokeWidth="6" strokeLinecap="round" />
            <circle cx="46" cy="45" r="3.5" fill="#FFF7EE" />
            <ellipse cx="27" cy="53" rx="14" ry="14" fill="#D96B38" />
            <ellipse cx="27" cy="56" rx="7" ry="9" fill="#FFF7EE" />
            <path d="M15 31l3-13 9 8z" fill="#D96B38" />
            <path d="M39 31l-3-13-9 8z" fill="#D96B38" />
            <ellipse cx="27" cy="34" rx="12" ry="10" fill="#E67E45" />
            <path d="M16 36c3 5 8 7 11 7s8-2 11-7l-11 3-11-3z" fill="#FFF7EE" />
            <circle cx="22.5" cy="33" r="1.7" fill="#231A14" />
            <circle cx="31.5" cy="33" r="1.7" fill="#231A14" />
            <circle cx="27" cy="38" r="2" fill="#231A14" />
          </svg>
        );
      case 'owl':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <ellipse cx="28" cy="46" rx="15" ry="20" fill="#7F5A44" />
            <ellipse cx="28" cy="51" rx="9" ry="12" fill="#EBD9C5" />
            <path d="M16 26l4-8 6 7zM40 26l-4-8-6 7z" fill="#634230" />
            <circle cx="22" cy="34" r="6" fill="#FFF8EE" />
            <circle cx="34" cy="34" r="6" fill="#FFF8EE" />
            <circle cx="22" cy="34" r="2.6" fill="#231A14" />
            <circle cx="34" cy="34" r="2.6" fill="#231A14" />
            <polygon points="28,37 25,42 31,42" fill="#E3A53B" />
            <rect x="20" y="65" width="5" height="3" rx="1.5" fill="#E3A53B" />
            <rect x="31" y="65" width="5" height="3" rx="1.5" fill="#E3A53B" />
          </svg>
        );
      case 'dragon':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M14 44L5 28l14 6z" fill="#2D6A4F" />
            <path d="M42 44l9-16-14 6z" fill="#2D6A4F" />
            <ellipse cx="28" cy="51" rx="13" ry="15" fill="#3B7A57" />
            <ellipse cx="28" cy="54" rx="7" ry="10" fill="#E9C46A" />
            <circle cx="28" cy="31" r="10" fill="#40916C" />
            <path d="M21 23l-3-8 7 5zM35 23l3-8-7 5z" fill="#E9C46A" />
            <circle cx="24" cy="30" r="1.9" fill="#FFD166" />
            <circle cx="32" cy="30" r="1.9" fill="#FFD166" />
            <path d="M39 62c7-1 9-7 7-12" stroke="#2D6A4F" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case 'globe':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="17" y="62" width="22" height="6" rx="3" fill="#8C5E3C" />
            <rect x="26.5" y="52" width="3" height="11" fill="#C9942A" />
            <path d="M28 12a20 20 0 010 40" stroke="#C9942A" strokeWidth="3" fill="none" />
            <circle cx="28" cy="32" r="15" fill="#5D8AA8" />
            <path d="M20 24c4-2 8 1 9 5s-4 8-8 6-3-9-1-11z" fill="#6B9E78" />
            <path d="M33 27c4 0 6 4 5 8s-6 5-7 1 0-9 2-9z" fill="#6B9E78" />
          </svg>
        );
      case 'hourglass':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="14" y="14" width="28" height="5" rx="2.5" fill="#9E6B43" />
            <rect x="14" y="63" width="28" height="5" rx="2.5" fill="#9E6B43" />
            <path d="M18 19h20c0 12-7 18-10 22 3 4 10 10 10 22H18c0-12 7-18 10-22-3-4-10-10-10-22z" fill="#E8F1F5" fillOpacity="0.65" stroke="#B59B83" strokeWidth="2" />
            <path d="M21 59h14l-7-10-7 10z" fill="#E3B23C" />
            <path d="M23 27h10l-5 8-5-8z" fill="#E3B23C" />
          </svg>
        );
      case 'bookendBrass':
        return (
          <svg width={w} height={h} viewBox="0 0 36 72" fill="none">
            <path d="M6 66h24v-5H12V24a3 3 0 00-6 0v42z" fill="#D4A345" />
            <circle cx="19" cy="48" r="7" stroke="#D4A345" strokeWidth="3" />
          </svg>
        );
      case 'stackedBooks':
        return (
          <svg width={w} height={h} viewBox="0 0 68 72" fill="none">
            <rect x="6" y="54" width="56" height="14" rx="3" fill="#4A6B5D" />
            <rect x="10" y="58" width="44" height="6" rx="1.5" fill="#E6D8C3" />
            <rect x="10" y="40" width="48" height="14" rx="3" fill="#B85C38" />
            <rect x="16" y="45" width="32" height="4" rx="1" fill="#F9E6C4" />
            <rect x="14" y="28" width="40" height="12" rx="3" fill="#3B4252" />
          </svg>
        );
      case 'frame':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="10" y="22" width="36" height="46" rx="5" fill="#8C5E3C" />
            <rect x="15" y="27" width="26" height="36" rx="2" fill="#F6EFE6" />
            <circle cx="28" cy="40" r="6" fill="#E3B23C" />
            <path d="M16 58l9-12 7 8 5-6 4 10H16z" fill="#5D7B6F" />
          </svg>
        );
      case 'glasses':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <circle cx="16" cy="56" r="9" stroke="#C9942A" strokeWidth="2.8" fill="#E8F1F5" fillOpacity="0.45" />
            <circle cx="40" cy="56" r="9" stroke="#C9942A" strokeWidth="2.8" fill="#E8F1F5" fillOpacity="0.45" />
            <path d="M25 56c2-2 4-2 6 0" stroke="#C9942A" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M8 52l9-16M48 52l-9-16" stroke="#C9942A" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'quill':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <path d="M24 44c4-14 14-26 24-32-2 14-10 24-21 32" fill="#F5EBE0" stroke="#C5B4A2" strokeWidth="1.4" />
            <path d="M25 46L44 16" stroke="#B08968" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="14" y="46" width="20" height="22" rx="6" fill="#264653" />
            <rect x="18" y="42" width="12" height="5" rx="2" fill="#C9942A" />
            <rect x="18" y="53" width="12" height="8" rx="2" fill="#F6EFE6" />
          </svg>
        );
      case 'camera':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="16" y="34" width="12" height="6" rx="2" fill="#4A4E5A" />
            <rect x="8" y="38" width="40" height="29" rx="7" fill="#3A3D46" />
            <rect x="8" y="45" width="40" height="16" fill="#8C5E3C" />
            <circle cx="29" cy="53" r="9.5" fill="#E6E2DC" />
            <circle cx="29" cy="53" r="6.5" fill="#23262E" />
            <circle cx="31.5" cy="50.5" r="2" fill="#A8DADC" />
            <circle cx="42" cy="42" r="2" fill="#E76F51" />
          </svg>
        );
      case 'compass':
        return (
          <svg width={w} height={h} viewBox="0 0 56 72" fill="none">
            <rect x="24" y="22" width="8" height="5" rx="2" fill="#C9942A" />
            <circle cx="28" cy="46" r="19" fill="#D4A345" />
            <circle cx="28" cy="46" r="15" fill="#FAF3E3" />
            <polygon points="28,34 31,46 28,44 25,46" fill="#C2412D" />
            <polygon points="28,58 31,46 28,48 25,46" fill="#264653" />
            <circle cx="28" cy="46" r="2.2" fill="#C9942A" />
          </svg>
        );
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        flexShrink: 0,
        pointerEvents: 'none',
        lineHeight: 0,
        marginBottom: realistic ? -3 : 0,
        filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.22))',
      }}
      aria-hidden="true"
    >
      {React.cloneElement(renderSvg(), {
        preserveAspectRatio: 'xMidYMax meet',
        style: { display: 'block' },
      })}
    </div>
  );
};

export const FairyLightsBanner: React.FC = () => {
  const bulbs = [
    { x: 45, y: 18 },
    { x: 115, y: 26 },
    { x: 185, y: 16 },
    { x: 255, y: 27 },
    { x: 325, y: 17 },
    { x: 395, y: 26 },
    { x: 465, y: 16 },
    { x: 535, y: 26 },
    { x: 605, y: 17 },
    { x: 675, y: 25 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 36,
        pointerEvents: 'none',
        zIndex: 8,
      }}
      aria-hidden="true"
    >
      <svg width="100%" height="36" viewBox="0 0 720 36" preserveAspectRatio="none">
        <path
          d="M0 10 Q 90 32, 180 14 T 360 15 T 540 14 T 720 12"
          fill="none"
          stroke="rgba(120, 95, 70, 0.55)"
          strokeWidth="1.6"
        />
        {bulbs.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r="9" fill="#FFE082" fillOpacity="0.28" />
            <circle
              cx={b.x}
              cy={b.y}
              r="3.6"
              fill="#FFF3C4"
              style={{
                animation: `gentleTwinkle ${2.2 + (i % 3) * 0.6}s ease-in-out infinite`,
                transformOrigin: `${b.x}px ${b.y}px`,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};
