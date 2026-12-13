import React from 'react';
import type { Book, ShelfType } from '../types/models';
import {
  computeSpineHeight,
  computeSpineWidth,
  getSpineFontFamily,
} from '../utils/spineGenerator';

interface BookSpineProps {
  book: Book;
  shelfType: ShelfType;
  spineDirection: 'bottom-up' | 'top-down';
  onSelect: (book: Book) => void;
}

const BADGE_SYMBOL: Record<Book['spine']['badge'], string> = {
  none: '',
  star: '★',
  heart: '♥',
  bookmark: '⚑',
  ribbon: '✦',
};

export const BookSpine: React.FC<BookSpineProps> = React.memo(
  ({ book, shelfType, spineDirection, onSelect }) => {
    const width = computeSpineWidth(book.pageCount, book.spine.thicknessFactor, shelfType);
    const height = computeSpineHeight(book.spine.heightFactor, shelfType);
    const fontFamily = getSpineFontFamily(book.spine.font);
    const isCompact = shelfType === 'library';
    const isBottomUp = spineDirection === 'bottom-up';

    const titleFontSize = isCompact
      ? width < 22
        ? 9
        : 10.5
      : shelfType === 'cozy'
        ? Math.min(15, Math.max(11, width * 0.27))
        : Math.min(13, Math.max(10, width * 0.27));

    const authorLast = book.authors[0]?.split(' ').slice(-1)[0] ?? '';

    return (
      <button
        type="button"
        onClick={() => onSelect(book)}
        title={`${book.title} – ${book.authors.join(', ')}`}
        aria-label={`${book.title}, ${book.authors.join(', ')}`}
        className={`book-spine-btn spine-tex-${book.spine.texture}`}
        style={{
          width,
          height,
          backgroundColor: book.spine.backgroundColor,
          color: book.spine.textColor,
          transform: book.spine.tilt ? `rotate(${book.spine.tilt}deg)` : undefined,
          marginRight: book.spine.tilt > 0 ? 3 : 1,
          marginLeft: book.spine.tilt < 0 ? 3 : 1,
        }}
      >
        {/* Top gold/accent bands */}
        {book.spine.goldBands && (
          <div
            style={{
              position: 'absolute',
              top: isCompact ? 7 : 12,
              left: 0,
              right: 0,
              height: isCompact ? 3 : 5,
              borderTop: `1.5px solid ${book.spine.accentColor}`,
              borderBottom: `1px solid ${book.spine.accentColor}`,
              opacity: 0.78,
            }}
          />
        )}

        {/* Reading-now subtle ribbon at top */}
        {book.readingStatus === 'reading' && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 4,
              width: isCompact ? 4 : 6,
              height: isCompact ? 12 : 18,
              background: '#E63946',
              borderRadius: '0 0 2px 2px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
              zIndex: 3,
            }}
          />
        )}

        {/* Top badge / favorite heart */}
        <div
          style={{
            paddingTop: book.spine.goldBands ? (isCompact ? 13 : 21) : isCompact ? 5 : 9,
            fontSize: isCompact ? 8 : 10,
            color:
              book.spine.badge === 'none' && book.isFavorite
                ? '#FF8FA3'
                : book.spine.accentColor,
            opacity: 0.92,
            lineHeight: 1,
            zIndex: 2,
          }}
        >
          {book.spine.badge !== 'none'
            ? BADGE_SYMBOL[book.spine.badge]
            : book.isFavorite
              ? '♥'
              : ''}
        </div>

        {/* Vertical Title */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isCompact ? '3px 1px' : '6px 3px',
            overflow: 'hidden',
            width: '100%',
            zIndex: 2,
          }}
        >
          <span
            style={{
              writingMode: 'vertical-rl',
              transform: isBottomUp ? 'rotate(180deg)' : undefined,
              fontFamily,
              fontSize: titleFontSize,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '0.015em',
              maxHeight: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 2px rgba(0,0,0,0.28)',
            }}
          >
            {book.title}
          </span>
        </div>

        {/* Bottom Author Surname (hidden on very thin compact spines) */}
        {!isCompact && width >= 30 && authorLast && (
          <div
            style={{
              paddingBottom: book.spine.goldBands ? 16 : 8,
              fontSize: 8.5,
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              opacity: 0.82,
              maxWidth: width - 4,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              zIndex: 2,
            }}
          >
            {authorLast.slice(0, 6)}
          </div>
        )}

        {/* Bottom gold bands */}
        {book.spine.goldBands && (
          <div
            style={{
              position: 'absolute',
              bottom: isCompact ? 7 : 10,
              left: 0,
              right: 0,
              height: isCompact ? 3 : 5,
              borderTop: `1px solid ${book.spine.accentColor}`,
              borderBottom: `1.5px solid ${book.spine.accentColor}`,
              opacity: 0.78,
            }}
          />
        )}
      </button>
    );
  }
);

BookSpine.displayName = 'BookSpine';
