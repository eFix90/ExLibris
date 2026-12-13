import React, { useState } from 'react';
import type {
  AppThemeId,
  DecorationKind,
  Language,
  ShelfCustomization,
  ShelfMaterial,
  ShelfType,
  WallStyle,
} from '../types/models';
import { formatText, getTranslations } from '../i18n/translations';
import { Icon, WavyDivider } from './M3Expressive';
import {
  DECORATION_CATALOG,
  ShelfDecorationItem,
  type DecorationCategory,
} from './ShelfDecorations';

interface ShelfStudioViewProps {
  language: Language;
  appTheme: AppThemeId;
  customization: ShelfCustomization;
  onChangeAppTheme: (theme: AppThemeId) => void;
  onChangeCustomization: (next: ShelfCustomization) => void;
  onOpenArrangeInShelf?: () => void;
}

const SHELF_TYPES: Array<{ id: ShelfType; icon: string }> = [
  { id: 'cozy', icon: 'shelves' },
  { id: 'classic', icon: 'book_5' },
  { id: 'library', icon: 'local_library' },
];

const MATERIALS: Array<{ id: ShelfMaterial; swatch: string }> = [
  { id: 'oak', swatch: 'linear-gradient(135deg,#d7a976,#9b6a3c)' },
  { id: 'walnut', swatch: 'linear-gradient(135deg,#754c32,#3e2415)' },
  { id: 'birch', swatch: 'linear-gradient(135deg,#f7f3ec,#cfc4b4)' },
  { id: 'obsidian', swatch: 'linear-gradient(135deg,#3a3f4a,#171a21)' },
  { id: 'sage', swatch: 'linear-gradient(135deg,#8aa695,#526e5e)' },
  { id: 'terracotta', swatch: 'linear-gradient(135deg,#cf7a57,#914427)' },
  { id: 'marble', swatch: 'linear-gradient(135deg,#f8f7f5,#d8d4ce)' },
];

const WALLS: Array<{ id: WallStyle; previewClass: string }> = [
  { id: 'plaster', previewClass: 'wall-plaster' },
  { id: 'botanical', previewClass: 'wall-botanical' },
  { id: 'brick', previewClass: 'wall-brick' },
  { id: 'starry', previewClass: 'wall-starry' },
  { id: 'linen', previewClass: 'wall-linen' },
  { id: 'cozyLights', previewClass: 'wall-cozyLights' },
];

const APP_THEMES: Array<{ id: AppThemeId; dot: string; bg: string }> = [
  { id: 'parchment', dot: '#B85C38', bg: '#F6EFE6' },
  { id: 'forest', dot: '#2D6A4F', bg: '#EEF4EF' },
  { id: 'midnight', dot: '#90B4FF', bg: '#101521' },
  { id: 'espresso', dot: '#F2A679', bg: '#17120F' },
  { id: 'blossom', dot: '#A44265', bg: '#FBF2F4' },
];

export const ShelfStudioView: React.FC<ShelfStudioViewProps> = ({
  language,
  appTheme,
  customization,
  onChangeAppTheme,
  onChangeCustomization,
  onOpenArrangeInShelf,
}) => {
  const t = getTranslations(language);
  const [decorCat, setDecorCat] = useState<DecorationCategory | 'all'>('all');

  const addDecoration = (kind: DecorationKind) => {
    const idx = customization.decorations.length;
    const shelfRow = Math.floor(idx / 3);
    const slotIndex = idx % 3 === 0 ? 0 : idx % 3 === 1 ? 3 : 999;
    onChangeCustomization({
      ...customization,
      decorations: [
        ...customization.decorations,
        {
          id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}-${kind}`,
          kind,
          shelfRow,
          slotIndex,
          position: slotIndex === 0 ? 'left' : slotIndex >= 900 ? 'right' : 'between',
        },
      ],
    });
  };

  const removeLastOfKind = (kind: DecorationKind) => {
    const idx = [...customization.decorations].reverse().findIndex((d) => d.kind === kind);
    if (idx === -1) return;
    const realIndex = customization.decorations.length - 1 - idx;
    onChangeCustomization({
      ...customization,
      decorations: customization.decorations.filter((_, i) => i !== realIndex),
    });
  };

  const filteredDecors =
    decorCat === 'all'
      ? DECORATION_CATALOG
      : DECORATION_CATALOG.filter((item) => item.category === decorCat);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div className="m3-card">
        <h2 style={{ margin: 0, fontSize: 26 }}>{t.studio.title}</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--md-on-surface-variant)' }}>
          {t.studio.subtitle}
        </p>
      </div>

      {/* 1. Shelf Type (Small / Medium / Large 500+) */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>{t.studio.shelfTypeTitle}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          {SHELF_TYPES.map((st) => {
            const active = customization.shelfType === st.id;
            const title =
              st.id === 'cozy'
                ? t.studio.typeCozy
                : st.id === 'classic'
                  ? t.studio.typeClassic
                  : t.studio.typeLibrary;
            const desc =
              st.id === 'cozy'
                ? t.studio.typeCozyDesc
                : st.id === 'classic'
                  ? t.studio.typeClassicDesc
                  : t.studio.typeLibraryDesc;

            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onChangeCustomization({ ...customization, shelfType: st.id })}
                style={{
                  textAlign: 'left',
                  padding: 15,
                  borderRadius: 22,
                  border: active ? '2px solid var(--md-primary)' : '1.5px solid var(--md-outline-variant)',
                  background: active ? 'var(--md-primary-container)' : 'var(--md-surface-low)',
                  color: active ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <Icon name={st.icon} size={26} filled={active} />
                <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>{title}</div>
                <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4, lineHeight: 1.4 }}>{desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Materials & Walls */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>{t.studio.materialTitle}</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {MATERIALS.map((mat) => {
              const active = customization.material === mat.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => onChangeCustomization({ ...customization, material: mat.id })}
                  className={`m3-chip ${active ? 'active' : ''}`}
                  style={{ padding: '7px 13px' }}
                >
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: mat.swatch,
                      border: '1.5px solid rgba(0,0,0,0.2)',
                    }}
                  />
                  {t.studio.materials[mat.id]}
                </button>
              );
            })}
          </div>
        </div>

        <WavyDivider />

        <div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 10 }}>{t.studio.wallTitle}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10 }}>
            {WALLS.map((w) => {
              const active = customization.wallStyle === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onChangeCustomization({ ...customization, wallStyle: w.id })}
                  style={{
                    border: active ? '2.5px solid var(--md-primary)' : '1.5px solid var(--md-outline-variant)',
                    borderRadius: 20,
                    padding: 6,
                    background: 'var(--md-surface)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div
                    className={w.previewClass}
                    style={{ height: 48, borderRadius: 14, marginBottom: 6 }}
                  />
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--md-on-surface)' }}>
                    {t.studio.walls[w.id]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Decorations & Accessories */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{t.studio.decorationsTitle}</div>
            <div style={{ fontSize: 12.5, color: 'var(--md-on-surface-variant)', marginTop: 2 }}>
              {t.studio.decorationsSubtitle}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="m3-chip active" style={{ cursor: 'default' }}>
              {formatText(t.studio.placedDecorations, { count: customization.decorations.length })}
            </span>
            {onOpenArrangeInShelf && (
              <button
                type="button"
                className="m3-pill-btn primary"
                style={{ padding: '8px 14px', fontSize: 12.5 }}
                onClick={onOpenArrangeInShelf}
              >
                <Icon name="open_with" size={17} />
                {t.studio.openInShelf}
              </button>
            )}
          </div>
        </div>

        {/* Category filter */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }} className="no-scrollbar">
          {(['all', 'plants', 'cozy', 'creatures', 'objects'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`m3-chip ${decorCat === cat ? 'active' : ''}`}
              onClick={() => setDecorCat(cat)}
            >
              {t.studio.decorCategories[cat]}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 10 }}>
          {filteredDecors.map(({ kind }) => {
            const count = customization.decorations.filter((d) => d.kind === kind).length;
            const placed = count > 0;
            return (
              <div
                key={kind}
                style={{
                  borderRadius: 22,
                  padding: '10px 8px',
                  border: placed ? '2px solid var(--md-primary)' : '1.5px solid var(--md-outline-variant)',
                  background: placed ? 'var(--md-primary-container)' : 'var(--md-surface-low)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  position: 'relative',
                }}
              >
                <button
                  type="button"
                  onClick={() => addDecoration(kind)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    width: '100%',
                    color: placed ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                  }}
                >
                  <ShelfDecorationItem kind={kind} scale={0.95} realistic={false} />
                  <span style={{ fontSize: 11.5, fontWeight: 600 }}>{t.studio.decor[kind]}</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {placed && (
                    <button
                      type="button"
                      onClick={() => removeLastOfKind(kind)}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'var(--md-surface)',
                        color: 'var(--md-on-surface)',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                      aria-label={t.studio.removeDecor}
                    >
                      −
                    </button>
                  )}
                  {placed && (
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{count}×</span>
                  )}
                  <button
                    type="button"
                    onClick={() => addDecoration(kind)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'var(--md-primary)',
                      color: 'var(--md-on-primary)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                    aria-label={t.studio.addAnother}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Atmosphere & Spine Direction */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>{t.studio.extrasTitle}</div>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 500 }}>
            <Icon name="light_mode" size={20} />
            {t.studio.fairyLights}
          </span>
          <input
            type="checkbox"
            checked={customization.showFairyLights}
            onChange={(e) =>
              onChangeCustomization({ ...customization, showFairyLights: e.target.checked })
            }
            style={{ width: 20, height: 20, accentColor: 'var(--md-primary)' }}
          />
        </label>

        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 500 }}>
            <Icon name="view_column" size={20} />
            {t.studio.bookends}
          </span>
          <input
            type="checkbox"
            checked={customization.showBookends}
            onChange={(e) =>
              onChangeCustomization({ ...customization, showBookends: e.target.checked })
            }
            style={{ width: 20, height: 20, accentColor: 'var(--md-primary)' }}
          />
        </label>

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{t.studio.spineDirection}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`m3-chip ${customization.spineDirection === 'bottom-up' ? 'active' : ''}`}
              onClick={() =>
                onChangeCustomization({ ...customization, spineDirection: 'bottom-up' })
              }
            >
              {t.studio.dirBottomUp}
            </button>
            <button
              type="button"
              className={`m3-chip ${customization.spineDirection === 'top-down' ? 'active' : ''}`}
              onClick={() =>
                onChangeCustomization({ ...customization, spineDirection: 'top-down' })
              }
            >
              {t.studio.dirTopDown}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Material 3 App Theme */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>{t.studio.appThemeTitle}</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {APP_THEMES.map((th) => {
            const active = appTheme === th.id;
            return (
              <button
                key={th.id}
                type="button"
                className={`m3-chip ${active ? 'active' : ''}`}
                onClick={() => onChangeAppTheme(th.id)}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: th.bg,
                    border: `4px solid ${th.dot}`,
                  }}
                />
                {t.studio.themes[th.id]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
