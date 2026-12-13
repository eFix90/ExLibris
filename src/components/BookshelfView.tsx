import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  Book,
  DecorationKind,
  Language,
  ShelfCustomization,
  ShelfDecoration,
} from '../types/models';
import { getTranslations } from '../i18n/translations';
import { computeSpineWidth } from '../utils/spineGenerator';
import { BookSpine } from './BookSpine';
import { Icon } from './M3Expressive';
import {
  DECORATION_CATALOG,
  FairyLightsBanner,
  REALISTIC_DIMENSIONS,
  ShelfDecorationItem,
  type DecorationCategory,
} from './ShelfDecorations';

interface BookshelfViewProps {
  books: Book[];
  customization: ShelfCustomization;
  onSelectBook: (book: Book) => void;
  rowLabel: (num: number) => string;
  emptyState?: React.ReactNode;
  language?: Language;
  arrangeMode?: boolean;
  onUpdateDecorations?: (decorations: ShelfDecoration[]) => void;
}

function resolveSlotIndex(d: ShelfDecoration, bookCount: number): number {
  if (typeof d.slotIndex === 'number') {
    if (d.slotIndex >= 900) return bookCount;
    return Math.max(0, Math.min(bookCount, d.slotIndex));
  }
  if (d.position === 'left') return 0;
  if (d.position === 'between' && typeof d.afterBookIndex === 'number') {
    return Math.max(0, Math.min(bookCount, d.afterBookIndex));
  }
  return bookCount;
}

interface ShelfRowProps {
  rowIndex: number;
  books: Book[];
  customization: ShelfCustomization;
  onSelectBook: (book: Book) => void;
  rowLabel: string;
  minRowHeight: number;
  arrangeMode: boolean;
  selectedDecorId: string | null;
  pendingKind: DecorationKind | null;
  onSelectDecor: (id: string) => void;
  onPlaceAtSlot: (rowIndex: number, slotIndex: number) => void;
  onDropAtSlot: (e: React.DragEvent, rowIndex: number, slotIndex: number) => void;
}

const DropSlotButton: React.FC<{
  active: boolean;
  onClick: () => void;
  onDrop: (e: React.DragEvent) => void;
}> = ({ active, onClick, onDrop }) => {
  const [hover, setHover] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onDragOver={(e) => {
        e.preventDefault();
        setHover(true);
      }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => {
        setHover(false);
        onDrop(e);
      }}
      style={{
        width: hover ? 34 : active ? 24 : 18,
        height: 58,
        borderRadius: 11,
        border: hover
          ? '2px solid var(--md-primary)'
          : active
            ? '2px dashed var(--md-primary)'
            : '1.5px dashed rgba(140, 110, 85, 0.55)',
        background: hover
          ? 'var(--md-primary-container)'
          : active
            ? 'rgba(184, 92, 56, 0.14)'
            : 'rgba(255, 255, 255, 0.28)',
        color: 'var(--md-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        margin: '0 2px 4px',
        transition: 'all 0.16s ease',
      }}
      title="Hier platzieren"
    >
      <Icon name="add" size={15} />
    </button>
  );
};

/**
 * Virtualized Shelf Row: supports free placement of decorations between any books.
 */
const VirtualShelfRow: React.FC<ShelfRowProps> = React.memo(
  ({
    rowIndex,
    books,
    customization,
    onSelectBook,
    rowLabel,
    minRowHeight,
    arrangeMode,
    selectedDecorId,
    pendingKind,
    onSelectDecor,
    onPlaceAtSlot,
    onDropAtSlot,
  }) => {
    const rowRef = useRef<HTMLDivElement | null>(null);
    const [isVisible, setIsVisible] = useState(rowIndex < 5);

    useEffect(() => {
      const el = rowRef.current;
      if (!el) return;
      if (typeof IntersectionObserver === 'undefined') {
        setIsVisible(true);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsVisible(entry.isIntersecting);
          }
        },
        { rootMargin: '420px 0px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    const rowDecors = customization.decorations.filter((d) => d.shelfRow === rowIndex);
    const decorBySlot = useMemo(() => {
      const map = new Map<number, ShelfDecoration[]>();
      for (const d of rowDecors) {
        const slot = resolveSlotIndex(d, books.length);
        const list = map.get(slot) ?? [];
        list.push(d);
        map.set(slot, list);
      }
      return map;
    }, [rowDecors, books.length]);

    const decorScale =
      customization.shelfType === 'cozy'
        ? 1.05
        : customization.shelfType === 'classic'
          ? 0.9
          : 0.7;

    const hasSlotReady = Boolean(selectedDecorId || pendingKind);

    const renderDecorNode = (d: ShelfDecoration) => {
      const isSelected = arrangeMode && selectedDecorId === d.id;
      if (!arrangeMode) {
        return <ShelfDecorationItem key={d.id} kind={d.kind} scale={decorScale} />;
      }
      return (
        <div
          key={d.id}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('text/exlibris-decor-id', d.id);
            onSelectDecor(d.id);
          }}
          onClick={() => onSelectDecor(d.id)}
          style={{
            cursor: 'grab',
            borderRadius: 14,
            padding: '2px 2px 0',
            border: isSelected ? '2.5px solid var(--md-primary)' : '1.5px dashed rgba(120,90,70,0.45)',
            background: isSelected ? 'rgba(184, 92, 56, 0.22)' : 'rgba(255,255,255,0.2)',
            transform: isSelected ? 'translateY(-3px) scale(1.04)' : undefined,
            transition: 'all 0.16s ease',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          <ShelfDecorationItem kind={d.kind} scale={decorScale} />
        </div>
      );
    };

    const leftSlotDecors = decorBySlot.get(0) ?? [];
    const rightSlotDecors = decorBySlot.get(books.length) ?? [];

    return (
      <div
        ref={rowRef}
        style={{
          marginBottom: customization.shelfType === 'library' ? 14 : 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-start',
            minHeight: minRowHeight,
            padding: '12px 10px 0',
            overflowX: 'hidden',
            touchAction: 'pan-y',
            gap: customization.shelfType === 'library' ? 1 : 3,
          }}
          aria-label={rowLabel}
        >
          {isVisible ? (
            <>
              {customization.showBookends && leftSlotDecors.length === 0 && !arrangeMode && (
                <ShelfDecorationItem kind="bookendBrass" scale={decorScale * 0.85} />
              )}

              {/* Slot 0 (far left) */}
              {arrangeMode && (
                <DropSlotButton
                  active={hasSlotReady}
                  onClick={() => onPlaceAtSlot(rowIndex, 0)}
                  onDrop={(e) => onDropAtSlot(e, rowIndex, 0)}
                />
              )}
              {leftSlotDecors.map(renderDecorNode)}

              {/* Books + interleaved decorations & slots */}
              {books.map((book, bIdx) => {
                const slotAfter = bIdx + 1;
                const betweenDecors =
                  slotAfter < books.length ? (decorBySlot.get(slotAfter) ?? []) : [];
                return (
                  <React.Fragment key={book.id}>
                    <BookSpine
                      book={book}
                      shelfType={customization.shelfType}
                      spineDirection={customization.spineDirection}
                      onSelect={onSelectBook}
                    />
                    {slotAfter < books.length && (
                      <>
                        {betweenDecors.map(renderDecorNode)}
                        {arrangeMode && (
                          <DropSlotButton
                            active={hasSlotReady}
                            onClick={() => onPlaceAtSlot(rowIndex, slotAfter)}
                            onDrop={(e) => onDropAtSlot(e, rowIndex, slotAfter)}
                          />
                        )}
                      </>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Far right slot (slot === books.length) */}
              {rightSlotDecors.map(renderDecorNode)}
              {arrangeMode && books.length > 0 && (
                <DropSlotButton
                  active={hasSlotReady}
                  onClick={() => onPlaceAtSlot(rowIndex, books.length)}
                  onDrop={(e) => onDropAtSlot(e, rowIndex, books.length)}
                />
              )}

              {customization.showBookends &&
                rightSlotDecors.length === 0 &&
                books.length > 0 &&
                !arrangeMode && (
                  <div style={{ transform: 'scaleX(-1)', display: 'flex', alignItems: 'flex-end' }}>
                    <ShelfDecorationItem kind="bookendBrass" scale={decorScale * 0.85} />
                  </div>
                )}
            </>
          ) : (
            <div style={{ height: minRowHeight - 12, width: '100%' }} />
          )}
        </div>

        {/* Physical Shelf Plank */}
        <div className={`shelf-plank plank-${customization.material}`} />
      </div>
    );
  }
);

VirtualShelfRow.displayName = 'VirtualShelfRow';

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  books,
  customization,
  onSelectBook,
  rowLabel,
  emptyState,
  language = 'de',
  arrangeMode = false,
  onUpdateDecorations,
}) => {
  const t = getTranslations(language);
  const wallRef = useRef<HTMLDivElement | null>(null);
  const [shelfWidth, setShelfWidth] = useState<number>(760);
  const [selectedDecorId, setSelectedDecorId] = useState<string | null>(null);
  const [pendingKind, setPendingKind] = useState<DecorationKind | null>(null);
  const [paletteCat, setPaletteCat] = useState<DecorationCategory | 'all'>('all');

  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const measure = () => {
      // Subtract inner wall + row padding (28 + 20 = 48px)
      const usable = Math.max(240, el.clientWidth - 52);
      setShelfWidth(usable);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!arrangeMode) {
      setSelectedDecorId(null);
      setPendingKind(null);
    }
  }, [arrangeMode]);

  const minRowHeight =
    customization.shelfType === 'cozy'
      ? 235
      : customization.shelfType === 'classic'
        ? 194
        : 148;

  const decorScale =
    customization.shelfType === 'cozy'
      ? 1.05
      : customization.shelfType === 'classic'
        ? 0.9
        : 0.7;

  /**
   * Dynamically packs books into rows based on the real measured container width
   * AND the actual width of decorations placed on each row, so books never overflow
   * off the right edge when decorations are added.
   */
  const rows = useMemo(() => {
    if (books.length === 0) return [];
    const gap = customization.shelfType === 'library' ? 2 : 5;
    const bookendAllowance = customization.showBookends && !arrangeMode ? 68 : 0;
    const arrangeSlotPerBook = arrangeMode ? 26 : 0;

    const result: Book[][] = [];
    let cursor = 0;
    let rowIdx = 0;

    while (cursor < books.length) {
      const rowDecors = customization.decorations.filter((d) => d.shelfRow === rowIdx);
      const decorsWidth = rowDecors.reduce((sum, d) => {
        const dim = REALISTIC_DIMENSIONS[d.kind] ?? { w: 52, h: 68 };
        return sum + Math.round(dim.w * decorScale) + (arrangeMode ? 12 : 6);
      }, 0);

      const availableForBooks = Math.max(
        110,
        shelfWidth - decorsWidth - bookendAllowance - (arrangeMode ? 32 : 0)
      );

      const currentRow: Book[] = [];
      let usedWidth = 0;

      while (cursor < books.length) {
        const b = books[cursor];
        const w =
          computeSpineWidth(b.pageCount, b.spine.thicknessFactor, customization.shelfType) +
          gap +
          arrangeSlotPerBook;

        // Always put at least 1 book on a row unless decorations already filled it completely
        if (currentRow.length > 0 && usedWidth + w > availableForBooks) {
          break;
        }
        currentRow.push(b);
        usedWidth += w;
        cursor++;
      }

      result.push(currentRow);
      rowIdx++;
    }

    return result;
  }, [
    books,
    shelfWidth,
    customization.shelfType,
    customization.decorations,
    customization.showBookends,
    arrangeMode,
    decorScale,
  ]);

  const selectedDecor = customization.decorations.find((d) => d.id === selectedDecorId) ?? null;

  const placeAtSlot = (rowIndex: number, slotIndex: number) => {
    if (!onUpdateDecorations) return;
    const rowLen = rows[rowIndex]?.length ?? 0;
    const pos: ShelfDecoration['position'] =
      slotIndex === 0 ? 'left' : slotIndex >= rowLen ? 'right' : 'between';

    if (pendingKind) {
      const created: ShelfDecoration = {
        id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: pendingKind,
        shelfRow: rowIndex,
        slotIndex,
        position: pos,
      };
      onUpdateDecorations([...customization.decorations, created]);
      setSelectedDecorId(created.id);
      setPendingKind(null);
      return;
    }

    if (selectedDecorId) {
      onUpdateDecorations(
        customization.decorations.map((d) =>
          d.id === selectedDecorId
            ? { ...d, shelfRow: rowIndex, slotIndex, position: pos }
            : d
        )
      );
    }
  };

  const handleDropAtSlot = (e: React.DragEvent, rowIndex: number, slotIndex: number) => {
    e.preventDefault();
    if (!onUpdateDecorations) return;
    const rowLen = rows[rowIndex]?.length ?? 0;
    const pos: ShelfDecoration['position'] =
      slotIndex === 0 ? 'left' : slotIndex >= rowLen ? 'right' : 'between';

    const existingId = e.dataTransfer.getData('text/exlibris-decor-id');
    const newKind = e.dataTransfer.getData('text/exlibris-decor-kind') as DecorationKind;

    if (existingId) {
      onUpdateDecorations(
        customization.decorations.map((d) =>
          d.id === existingId ? { ...d, shelfRow: rowIndex, slotIndex, position: pos } : d
        )
      );
      setSelectedDecorId(existingId);
      setPendingKind(null);
    } else if (newKind) {
      const created: ShelfDecoration = {
        id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: newKind,
        shelfRow: rowIndex,
        slotIndex,
        position: pos,
      };
      onUpdateDecorations([...customization.decorations, created]);
      setSelectedDecorId(created.id);
      setPendingKind(null);
    }
  };

  const nudgeSelected = (deltaSlot: number, deltaRow: number) => {
    if (!selectedDecor || !onUpdateDecorations) return;
    const maxRow = Math.max(0, rows.length - 1);
    const nextRow = Math.max(0, Math.min(maxRow, selectedDecor.shelfRow + deltaRow));
    const currentRowLen = rows[selectedDecor.shelfRow]?.length ?? 0;
    const nextRowLen = rows[nextRow]?.length ?? 0;
    const curSlot = resolveSlotIndex(selectedDecor, currentRowLen);
    const nextSlot = Math.max(0, Math.min(nextRowLen, curSlot + deltaSlot));
    const pos: ShelfDecoration['position'] =
      nextSlot === 0 ? 'left' : nextSlot >= nextRowLen ? 'right' : 'between';

    onUpdateDecorations(
      customization.decorations.map((d) =>
        d.id === selectedDecor.id
          ? { ...d, shelfRow: nextRow, slotIndex: nextSlot, position: pos }
          : d
      )
    );
  };

  const removeSelected = () => {
    if (!selectedDecor || !onUpdateDecorations) return;
    onUpdateDecorations(customization.decorations.filter((d) => d.id !== selectedDecor.id));
    setSelectedDecorId(null);
  };

  const filteredCatalog = useMemo(
    () =>
      paletteCat === 'all'
        ? DECORATION_CATALOG
        : DECORATION_CATALOG.filter((item) => item.category === paletteCat),
    [paletteCat]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Free Decoration Placement Dock */}
      {arrangeMode && onUpdateDecorations && (
        <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 13, color: 'var(--md-on-surface-variant)', lineHeight: 1.45 }}>
            {t.studio.arrangeHint}
          </div>

          {/* Selected Decoration Fine Controls */}
          {selectedDecor && (
            <div
              className="m3-card-tonal"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5 }}>
                <ShelfDecorationItem kind={selectedDecor.kind} scale={0.7} realistic={false} />
                <span>{t.studio.decor[selectedDecor.kind]}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="m3-chip"
                  onClick={() => nudgeSelected(-1, 0)}
                  title={t.studio.moveLeft}
                >
                  <Icon name="arrow_back" size={16} />
                  {t.studio.moveLeft}
                </button>
                <button
                  type="button"
                  className="m3-chip"
                  onClick={() => nudgeSelected(1, 0)}
                  title={t.studio.moveRight}
                >
                  {t.studio.moveRight}
                  <Icon name="arrow_forward" size={16} />
                </button>
                {rows.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="m3-chip"
                      onClick={() => nudgeSelected(0, -1)}
                      title={t.studio.rowUp}
                    >
                      <Icon name="arrow_upward" size={16} />
                    </button>
                    <button
                      type="button"
                      className="m3-chip"
                      onClick={() => nudgeSelected(0, 1)}
                      title={t.studio.rowDown}
                    >
                      <Icon name="arrow_downward" size={16} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="m3-chip"
                  style={{ color: 'var(--md-error)' }}
                  onClick={removeSelected}
                >
                  <Icon name="delete_outline" size={16} />
                  {t.studio.removeDecor}
                </button>
              </div>
            </div>
          )}

          {/* Category Filter Chips */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }} className="no-scrollbar">
            {(['all', 'plants', 'cozy', 'creatures', 'objects'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`m3-chip ${paletteCat === cat ? 'active' : ''}`}
                onClick={() => setPaletteCat(cat)}
                style={{ padding: '6px 12px', fontSize: 12 }}
              >
                {t.studio.decorCategories[cat]}
              </button>
            ))}
          </div>

          {/* Draggable & Tappable Accessory Tray */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
            {filteredCatalog.map((item) => {
              const isPicked = pendingKind === item.kind;
              return (
                <button
                  key={item.kind}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/exlibris-decor-kind', item.kind);
                    setPendingKind(item.kind);
                    setSelectedDecorId(null);
                  }}
                  onClick={() => {
                    setSelectedDecorId(null);
                    setPendingKind((prev) => (prev === item.kind ? null : item.kind));
                  }}
                  style={{
                    flexShrink: 0,
                    minWidth: 78,
                    padding: '8px 6px',
                    borderRadius: 18,
                    border: isPicked
                      ? '2px solid var(--md-primary)'
                      : '1.5px solid var(--md-outline-variant)',
                    background: isPicked ? 'var(--md-primary-container)' : 'var(--md-surface-low)',
                    color: isPicked ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'grab',
                  }}
                >
                  <ShelfDecorationItem kind={item.kind} scale={0.82} realistic={false} />
                  <span style={{ fontSize: 10.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {t.studio.decor[item.kind]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Bookshelf Wall */}
      <div ref={wallRef} className={`bookshelf-wall wall-${customization.wallStyle}`}>
        {customization.showFairyLights && <FairyLightsBanner />}

        <div style={{ position: 'relative', zIndex: 2, paddingTop: customization.showFairyLights ? 16 : 0 }}>
          {rows.length === 0 ? (
            emptyState
          ) : (
            rows.map((rowBooks, idx) => (
              <VirtualShelfRow
                key={`${customization.shelfType}-${idx}`}
                rowIndex={idx}
                books={rowBooks}
                customization={customization}
                onSelectBook={onSelectBook}
                rowLabel={rowLabel(idx + 1)}
                minRowHeight={minRowHeight}
                arrangeMode={arrangeMode}
                selectedDecorId={selectedDecorId}
                pendingKind={pendingKind}
                onSelectDecor={(id) => {
                  setPendingKind(null);
                  setSelectedDecorId((prev) => (prev === id ? null : id));
                }}
                onPlaceAtSlot={placeAtSlot}
                onDropAtSlot={handleDropAtSlot}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
