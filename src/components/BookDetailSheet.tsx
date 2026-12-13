import React, { useEffect, useState } from 'react';
import type {
  Book,
  Language,
  ReadingStatus,
  SpineBadge,
  SpineFont,
  SpineTexture,
} from '../types/models';
import { formatText, getTranslations } from '../i18n/translations';
import { fetchAuthorBio, lookupBooks } from '../services/bookApi';
import { CURATED_SPINE_PALETTES } from '../utils/spineGenerator';
import { BookSpine } from './BookSpine';
import { Icon, WavyDivider, WavyProgressIndicator } from './M3Expressive';

interface BookDetailSheetProps {
  book: Book;
  language: Language;
  readOnly?: boolean;
  friendName?: string;
  otherBooksByAuthor: Book[];
  onClose: () => void;
  onUpdateBook?: (book: Book) => void;
  onDeleteBook?: (bookId: string) => void;
  onCopyFriendBook?: (book: Book) => void;
  alreadyInMyShelf?: boolean;
  onSelectOtherBook?: (book: Book) => void;
}

export const BookDetailSheet: React.FC<BookDetailSheetProps> = ({
  book,
  language,
  readOnly = false,
  friendName,
  otherBooksByAuthor,
  onClose,
  onUpdateBook,
  onDeleteBook,
  onCopyFriendBook,
  alreadyInMyShelf = false,
  onSelectOtherBook,
}) => {
  const t = getTranslations(language);
  const [coverFailed, setCoverFailed] = useState(false);
  const [authorBio, setAuthorBio] = useState<string | undefined>(book.authorBio);
  const [authorBioSource, setAuthorBioSource] = useState<string | undefined>(book.authorBioSource);
  const [loadingBio, setLoadingBio] = useState(false);
  const [showSpineStudio, setShowSpineStudio] = useState(false);
  const [editingMeta, setEditingMeta] = useState(false);
  const [editTitle, setEditTitle] = useState(book.title);
  const [editAuthor, setEditAuthor] = useState(book.authors.join(', '));
  const [editPages, setEditPages] = useState(String(book.pageCount));
  const [refreshingMeta, setRefreshingMeta] = useState(false);

  useEffect(() => {
    setEditTitle(book.title);
    setEditAuthor(book.authors.join(', '));
    setEditPages(String(book.pageCount));
    setEditingMeta(false);
  }, [book.id]);

  const handleRefreshFromIsbn = async () => {
    if (!book.isbn || readOnly || !onUpdateBook) return;
    setRefreshingMeta(true);
    const found = await lookupBooks(book.isbn);
    setRefreshingMeta(false);
    const fresh = found[0];
    if (fresh) {
      onUpdateBook({
        ...book,
        title: fresh.title || book.title,
        subtitle: fresh.subtitle ?? book.subtitle,
        authors: fresh.authors.length ? fresh.authors : book.authors,
        publisher: fresh.publisher ?? book.publisher,
        publishedYear: fresh.publishedYear ?? book.publishedYear,
        pageCount: fresh.pageCount || book.pageCount,
        description: fresh.description ?? book.description,
        descriptionSource: fresh.descriptionSource ?? book.descriptionSource,
        coverUrl: fresh.coverUrl ?? book.coverUrl,
      });
      setEditTitle(fresh.title || book.title);
      setEditAuthor((fresh.authors.length ? fresh.authors : book.authors).join(', '));
      setEditPages(String(fresh.pageCount || book.pageCount));
    }
  };

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    update({
      title: editTitle.trim(),
      authors: editAuthor
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      pageCount: Math.max(20, parseInt(editPages, 10) || book.pageCount),
    });
    setEditingMeta(false);
  };

  useEffect(() => {
    setCoverFailed(false);
    setAuthorBio(book.authorBio);
    setAuthorBioSource(book.authorBioSource);

    const expectedLangMarker = `(${language.toUpperCase()},`;
    const cachedMatchesLang = Boolean(
      book.authorBio &&
        book.authorBio.length >= 160 &&
        book.authorBioSource?.includes(expectedLangMarker)
    );

    if (!cachedMatchesLang && book.authors[0]) {
      let active = true;
      setLoadingBio(true);
      fetchAuthorBio(book.authors[0], language).then((res) => {
        if (!active) return;
        setLoadingBio(false);
        if (res) {
          setAuthorBio(res.bio);
          setAuthorBioSource(res.source);
          if (!readOnly && onUpdateBook) {
            onUpdateBook({ ...book, authorBio: res.bio, authorBioSource: res.source });
          }
        }
      });
      return () => {
        active = false;
      };
    }
  }, [book.id, language]);

  const update = (patch: Partial<Book>) => {
    if (readOnly || !onUpdateBook) return;
    onUpdateBook({ ...book, ...patch });
  };

  const updateSpine = (patch: Partial<Book['spine']>) => {
    if (readOnly || !onUpdateBook) return;
    onUpdateBook({ ...book, spine: { ...book.spine, ...patch } });
  };

  const statusOptions: Array<{ id: ReadingStatus; label: string; icon: string }> = [
    { id: 'unread', label: t.shelf.statusUnread, icon: 'bookmark_border' },
    { id: 'reading', label: t.shelf.statusReading, icon: 'auto_stories' },
    { id: 'finished', label: t.shelf.statusFinished, icon: 'task_alt' },
  ];

  const textures: Array<{ id: SpineTexture; label: string }> = [
    { id: 'matte', label: t.bookDetail.textureMatte },
    { id: 'linen', label: t.bookDetail.textureLinen },
    { id: 'leather', label: t.bookDetail.textureLeather },
    { id: 'glossy', label: t.bookDetail.textureGlossy },
    { id: 'vintage', label: t.bookDetail.textureVintage },
  ];

  const fonts: Array<{ id: SpineFont; label: string }> = [
    { id: 'serif', label: t.bookDetail.fontSerif },
    { id: 'sans', label: t.bookDetail.fontSans },
    { id: 'display', label: t.bookDetail.fontDisplay },
    { id: 'classic', label: t.bookDetail.fontClassic },
  ];

  const badges: SpineBadge[] = ['none', 'star', 'heart', 'bookmark', 'ribbon'];

  return (
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-label={book.title}>
        {/* Drag handle */}
        <div
          style={{
            width: 42,
            height: 4.5,
            borderRadius: 99,
            background: 'var(--md-outline)',
            opacity: 0.5,
            margin: '0 auto 14px',
          }}
        />

        {readOnly && friendName && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 16,
              background: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
              fontSize: 13,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span>{formatText(t.bookDetail.friendReadOnly, { name: friendName })}</span>
            {onCopyFriendBook && (
              <button
                type="button"
                className="m3-pill-btn primary"
                style={{ padding: '7px 14px', fontSize: 12.5 }}
                disabled={alreadyInMyShelf}
                onClick={() => onCopyFriendBook(book)}
              >
                <Icon name={alreadyInMyShelf ? 'check' : 'library_add'} size={16} />
                {alreadyInMyShelf ? t.bookDetail.alreadyInMyShelf : t.bookDetail.addToMyShelf}
              </button>
            )}
          </div>
        )}

        {/* Top Header: Cover + Meta */}
        <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
          {/* Front Cover or Procedural Fallback */}
          <div
            style={{
              width: 112,
              height: 166,
              borderRadius: 16,
              overflow: 'hidden',
              flexShrink: 0,
              background: book.spine.backgroundColor,
              color: book.spine.textColor,
              boxShadow: '0 14px 26px -10px rgba(0,0,0,0.42)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: book.coverUrl && !coverFailed ? 0 : 12,
              position: 'relative',
            }}
          >
            {book.coverUrl && !coverFailed ? (
              <img
                src={book.coverUrl}
                alt={book.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={() => setCoverFailed(true)}
              />
            ) : (
              <>
                <div style={{ fontSize: 10, opacity: 0.78, textTransform: 'uppercase' }}>
                  {book.authors[0]}
                </div>
                <div className="font-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>
                  {book.title}
                </div>
                <div style={{ height: 3, width: 32, borderRadius: 9, background: book.spine.accentColor }} />
              </>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 23, lineHeight: 1.2 }}>{book.title}</h2>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {!readOnly && (
                  <button
                    type="button"
                    className="m3-icon-btn"
                    onClick={() => setEditingMeta((v) => !v)}
                    aria-label={language === 'de' ? 'Buchdaten bearbeiten' : 'Edit book info'}
                    title={language === 'de' ? 'Titel / Autor bearbeiten' : 'Edit title / author'}
                  >
                    <Icon name={editingMeta ? 'check' : 'edit'} size={19} />
                  </button>
                )}
                <button type="button" className="m3-icon-btn" onClick={onClose} aria-label={t.bookDetail.close}>
                  <Icon name="close" size={20} />
                </button>
              </div>
            </div>

            {book.subtitle && (
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--md-on-surface-variant)' }}>
                {book.subtitle}
              </p>
            )}

            <div style={{ marginTop: 8, fontSize: 15, fontWeight: 600, color: 'var(--md-primary)' }}>
              {t.bookDetail.by} {book.authors.join(', ')}
            </div>

            {/* Metadata Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              <span className="m3-chip" style={{ cursor: 'default', padding: '5px 11px', fontSize: 12 }}>
                <Icon name="auto_stories" size={15} />
                {formatText(t.bookDetail.pages, { count: book.pageCount })}
              </span>
              {book.publishedYear && (
                <span className="m3-chip" style={{ cursor: 'default', padding: '5px 11px', fontSize: 12 }}>
                  <Icon name="calendar_today" size={14} />
                  {book.publishedYear}
                </span>
              )}
              {book.publisher && (
                <span className="m3-chip" style={{ cursor: 'default', padding: '5px 11px', fontSize: 12 }}>
                  {book.publisher}
                </span>
              )}
            </div>
            <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--md-on-surface-variant)' }}>
              {t.bookDetail.isbn}: {book.isbn}
            </div>
          </div>
        </div>

        <WavyDivider style={{ margin: '18px 0' }} />

        {/* Quick Title / Author Edit & ISBN Refresh */}
        {!readOnly && editingMeta && (
          <form
            onSubmit={handleSaveMeta}
            className="m3-card-tonal"
            style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 14 }}>
                {language === 'de' ? 'Buchdaten korrigieren' : 'Edit book metadata'}
              </strong>
              {book.isbn && !book.isbn.startsWith('CUSTOM-') && (
                <button
                  type="button"
                  className="m3-chip"
                  disabled={refreshingMeta}
                  onClick={handleRefreshFromIsbn}
                >
                  <Icon name="sync" size={16} />
                  {refreshingMeta
                    ? language === 'de'
                      ? 'Lade neu…'
                      : 'Refreshing…'
                    : language === 'de'
                      ? 'Per ISBN neu laden'
                      : 'Refresh via ISBN'}
                </button>
              )}
            </div>
            <input
              className="m3-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder={t.scanner.fieldTitle}
              required
            />
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
              <input
                className="m3-input"
                value={editAuthor}
                onChange={(e) => setEditAuthor(e.target.value)}
                placeholder={t.scanner.fieldAuthor}
              />
              <input
                className="m3-input"
                type="number"
                min={20}
                max={2500}
                value={editPages}
                onChange={(e) => setEditPages(e.target.value)}
                placeholder={t.scanner.fieldPages}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="m3-pill-btn ghost"
                style={{ padding: '8px 14px' }}
                onClick={() => setEditingMeta(false)}
              >
                {t.bookDetail.close}
              </button>
              <button type="submit" className="m3-pill-btn primary" style={{ padding: '8px 16px' }}>
                <Icon name="check" size={17} />
                {t.profile.save}
              </button>
            </div>
          </form>
        )}

        {/* Reading Status & Progress (Editable for own books) */}
        {!readOnly && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {statusOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`m3-chip ${book.readingStatus === opt.id ? 'active' : ''}`}
                  onClick={() =>
                    update({
                      readingStatus: opt.id,
                      readingProgress: opt.id === 'finished' ? 100 : opt.id === 'unread' ? 0 : book.readingProgress || 25,
                    })
                  }
                >
                  <Icon name={opt.icon} size={16} filled={book.readingStatus === opt.id} />
                  {opt.label}
                </button>
              ))}
            </div>

            {book.readingStatus === 'reading' && (
              <div className="m3-card-tonal" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                  <span>{t.bookDetail.readingProgress}</span>
                  <span>{book.readingProgress}%</span>
                </div>
                <WavyProgressIndicator value={book.readingProgress} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={book.readingProgress}
                  onChange={(e) => update({ readingProgress: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--md-primary)' }}
                />
              </div>
            )}

            {/* Favorite Toggle & Star Rating */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13.5, fontWeight: 600 }}>{t.bookDetail.favoriteLabel}</span>
                <button
                  type="button"
                  className={`m3-chip ${book.isFavorite ? 'active' : ''}`}
                  onClick={() => update({ isFavorite: !book.isFavorite })}
                  style={
                    book.isFavorite
                      ? {
                          background: '#FCE0E6',
                          color: '#A42343',
                          borderColor: '#E598AC',
                        }
                      : undefined
                  }
                >
                  <Icon name="favorite" filled={Boolean(book.isFavorite)} size={17} />
                  {book.isFavorite ? t.bookDetail.isFavoriteActive : t.bookDetail.markAsFavorite}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13.5, fontWeight: 600 }}>{t.bookDetail.yourRating}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => update({ rating: book.rating === star ? 0 : star })}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 4,
                        color: star <= book.rating ? 'var(--md-tertiary)' : 'var(--md-outline)',
                      }}
                    >
                      <Icon name="star" filled={star <= book.rating} size={26} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div style={{ marginBottom: 18 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>{t.bookDetail.summary}</h3>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--md-on-surface)' }}>
            {book.description || t.bookDetail.noSummary}
          </p>
          {book.descriptionSource && (
            <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--md-on-surface-variant)' }}>
              {formatText(t.bookDetail.sourceNote, { source: book.descriptionSource })}
            </div>
          )}
        </div>

        {/* About the Author */}
        <div className="m3-card-tonal" style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Icon name="person_book" size={20} style={{ color: 'var(--md-primary)' }} />
            <h3 style={{ margin: 0, fontSize: 17 }}>{t.bookDetail.aboutAuthor}</h3>
          </div>
          {loadingBio ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <WavyProgressIndicator />
              <span style={{ fontSize: 13, color: 'var(--md-on-surface-variant)' }}>
                {t.bookDetail.loadingAuthor}
              </span>
            </div>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--md-on-surface)' }}>
                {authorBio || t.bookDetail.noAuthorBio}
              </p>
              {authorBioSource && (
                <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--md-on-surface-variant)' }}>
                  {formatText(t.bookDetail.sourceNote, { source: authorBioSource })}
                </div>
              )}
            </>
          )}

          {otherBooksByAuthor.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--md-on-surface-variant)', marginBottom: 6 }}>
                {t.bookDetail.moreByAuthor}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {otherBooksByAuthor.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className="m3-chip"
                    onClick={() => onSelectOtherBook?.(b)}
                  >
                    {b.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Personal Notes & Spine Studio Toggle */}
        {!readOnly && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 6 }}>
                {t.bookDetail.personalNotes}
              </div>
              <textarea
                className="m3-input"
                rows={3}
                placeholder={t.bookDetail.notesPlaceholder}
                value={book.notes}
                onChange={(e) => update({ notes: e.target.value })}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 13.5,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={book.isPrivate}
                onChange={(e) => update({ isPrivate: e.target.checked })}
                style={{ width: 18, height: 18, accentColor: 'var(--md-primary)' }}
              />
              {t.bookDetail.privateBook}
            </label>

            {/* Spine Studio Collapsible */}
            <button
              type="button"
              className="m3-pill-btn tonal"
              onClick={() => setShowSpineStudio((s) => !s)}
            >
              <Icon name="palette" size={19} />
              {t.bookDetail.customizeSpine}
            </button>

            {showSpineStudio && (
              <div className="m3-card-tonal" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: 18,
                      background: 'var(--md-surface)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      minHeight: 205,
                    }}
                  >
                    <BookSpine
                      book={book}
                      shelfType="classic"
                      spineDirection="bottom-up"
                      onSelect={() => {}}
                    />
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{t.bookDetail.spineEditorTitle}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      {CURATED_SPINE_PALETTES.slice(0, 12).map((pal) => (
                        <button
                          key={pal.bg}
                          type="button"
                          onClick={() =>
                            updateSpine({
                              backgroundColor: pal.bg,
                              accentColor: pal.accent,
                              textColor: pal.text,
                            })
                          }
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: pal.bg,
                            border:
                              book.spine.backgroundColor === pal.bg
                                ? '3px solid var(--md-primary)'
                                : '2px solid rgba(255,255,255,0.6)',
                            cursor: 'pointer',
                          }}
                          aria-label={pal.bg}
                        />
                      ))}
                      <input
                        type="color"
                        value={book.spine.backgroundColor}
                        onChange={(e) => updateSpine({ backgroundColor: e.target.value })}
                        title={t.bookDetail.spineColor}
                        style={{ width: 28, height: 28, border: 'none', borderRadius: '50%', cursor: 'pointer' }}
                      />
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={book.spine.goldBands}
                        onChange={(e) => updateSpine({ goldBands: e.target.checked })}
                      />
                      {t.bookDetail.spineGoldBands}
                    </label>
                  </div>
                </div>

                {/* Texture */}
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>{t.bookDetail.spineTexture}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {textures.map((tex) => (
                      <button
                        key={tex.id}
                        type="button"
                        className={`m3-chip ${book.spine.texture === tex.id ? 'active' : ''}`}
                        onClick={() => updateSpine({ texture: tex.id })}
                      >
                        {tex.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font */}
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>{t.bookDetail.spineFont}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {fonts.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`m3-chip ${book.spine.font === f.id ? 'active' : ''}`}
                        onClick={() => updateSpine({ font: f.id })}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Badge */}
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>{t.bookDetail.spineBadge}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {badges.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`m3-chip ${book.spine.badge === b ? 'active' : ''}`}
                        onClick={() => updateSpine({ badge: b })}
                      >
                        {b === 'none' ? '—' : b === 'star' ? '★' : b === 'heart' ? '♥' : b === 'bookmark' ? '⚑' : '✦'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Thickness & Height */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {t.bookDetail.spineThickness}
                    <input
                      type="range"
                      min={0.75}
                      max={1.35}
                      step={0.05}
                      value={book.spine.thicknessFactor}
                      onChange={(e) => updateSpine({ thicknessFactor: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: 'var(--md-primary)' }}
                    />
                  </label>
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {t.bookDetail.spineHeight}
                    <input
                      type="range"
                      min={0.85}
                      max={1.12}
                      step={0.02}
                      value={book.spine.heightFactor}
                      onChange={(e) => updateSpine({ heightFactor: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: 'var(--md-primary)' }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Delete */}
            {onDeleteBook && (
              <button
                type="button"
                className="m3-pill-btn outlined"
                style={{ color: 'var(--md-error)', borderColor: 'var(--md-error)' }}
                onClick={() => {
                  onDeleteBook(book.id);
                  onClose();
                }}
              >
                <Icon name="delete_outline" size={18} />
                {t.bookDetail.deleteBook}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
