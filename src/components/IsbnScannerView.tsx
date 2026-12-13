import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import type { Book, Language } from '../types/models';
import { formatText, getTranslations } from '../i18n/translations';
import {
  buildBookFromLookup,
  lookupBooks,
  normalizeIsbn,
  type BookLookupResult,
} from '../services/bookApi';
import { generateProceduralSpine } from '../utils/spineGenerator';
import { Icon, WavyDivider, WavyProgressIndicator } from './M3Expressive';

interface IsbnScannerViewProps {
  language: Language;
  existingIsbns: Set<string>;
  availableShelves: string[];
  onAddBooks: (books: Book[]) => void;
}

const SAMPLE_ISBNS = [
  { label: 'Der kleine Prinz', isbn: '9783791504650' },
  { label: '1984', isbn: '9780141036144' },
  { label: 'Der Alchimist', isbn: '9783257237276' },
  { label: 'Die Känguru-Chroniken', isbn: '9783548372570' },
];

export const IsbnScannerView: React.FC<IsbnScannerViewProps> = ({
  language,
  existingIsbns,
  availableShelves,
  onAddBooks,
}) => {
  const t = getTranslations(language);
  const [mode, setMode] = useState<'camera' | 'manual' | 'custom'>('manual');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [batchQueue, setBatchQueue] = useState<Book[]>([]);

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BookLookupResult[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Custom book form
  const [customTitle, setCustomTitle] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');
  const [customIsbn, setCustomIsbn] = useState('');
  const [customPages, setCustomPages] = useState('320');
  const [customYear, setCustomYear] = useState(String(new Date().getFullYear()));
  const [customPublisher, setCustomPublisher] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [targetShelf, setTargetShelf] = useState(availableShelves[0] ?? 'Mein Regal');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const lastScannedRef = useRef<string>('');

  const stopCamera = () => {
    try {
      controlsRef.current?.stop();
    } catch {
      // ignore
    }
    controlsRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleLookup = async (searchText: string) => {
    const clean = searchText.trim();
    if (!clean) return;
    setLoading(true);
    setFeedback(null);
    const found = await lookupBooks(clean);
    setResults(found);
    setLoading(false);
    if (found.length === 0) {
      setFeedback(t.scanner.notFound);
    }
  };

  const handleAddLookupResult = async (res: BookLookupResult) => {
    const book = await buildBookFromLookup(res, targetShelf);
    if (batchMode) {
      setBatchQueue((prev) => [...prev, book]);
      setFeedback(formatText(t.scanner.addedSuccess, { title: book.title }));
    } else {
      onAddBooks([book]);
      setFeedback(formatText(t.scanner.addedSuccess, { title: book.title }));
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setMode('camera');
    setCameraActive(true);

    // Wait a tick for <video> element to mount
    setTimeout(async () => {
      if (!videoRef.current) return;
      try {
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
            },
          },
          videoRef.current,
          async (result) => {
            if (!result) return;
            const text = normalizeIsbn(result.getText());
            if ((text.length === 13 || text.length === 10) && text !== lastScannedRef.current) {
              lastScannedRef.current = text;
              if (navigator.vibrate) navigator.vibrate(45);
              setQuery(text);
              await handleLookup(text);
              if (!batchMode) {
                stopCamera();
              } else {
                setTimeout(() => {
                  lastScannedRef.current = '';
                }, 2200);
              }
            }
          }
        );
        controlsRef.current = controls;
      } catch {
        setCameraError(t.scanner.cameraPermissionError);
        setCameraActive(false);
      }
    }, 80);
  };

  const handleSaveCustomBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customAuthor.trim()) return;
    const pages = Math.max(20, parseInt(customPages, 10) || 280);
    const isbn = normalizeIsbn(customIsbn) || `CUSTOM-${Date.now().toString().slice(-6)}`;
    const newBook: Book = {
      id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isbn,
      title: customTitle.trim(),
      authors: customAuthor
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      publisher: customPublisher.trim() || undefined,
      publishedYear: customYear.trim() || undefined,
      pageCount: pages,
      description: customDesc.trim() || undefined,
      categories: [targetShelf],
      readingStatus: 'unread',
      readingProgress: 0,
      rating: 0,
      notes: '',
      shelfName: targetShelf,
      isPrivate: false,
      addedAt: new Date().toISOString(),
      spine: generateProceduralSpine(`${isbn}-${customTitle}`, pages, [targetShelf]),
    };

    onAddBooks([newBook]);
    setFeedback(formatText(t.scanner.addedSuccess, { title: newBook.title }));
    setCustomTitle('');
    setCustomAuthor('');
    setCustomIsbn('');
    setCustomDesc('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 26 }}>{t.scanner.title}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--md-on-surface-variant)' }}>
              {t.scanner.subtitle}
            </p>
          </div>
          <button
            type="button"
            className={`m3-chip ${batchMode ? 'active' : ''}`}
            onClick={() => setBatchMode((b) => !b)}
            title={t.scanner.batchModeHint}
          >
            <Icon name="layers" size={18} />
            {t.scanner.batchMode}
          </button>
        </div>

        {/* Mode Selector Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`m3-chip ${mode === 'camera' ? 'active' : ''}`}
            onClick={() => {
              if (!cameraActive) startCamera();
              else setMode('camera');
            }}
          >
            <Icon name="barcode_scanner" size={18} />
            {t.scanner.cameraTab}
          </button>
          <button
            type="button"
            className={`m3-chip ${mode === 'manual' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setMode('manual');
            }}
          >
            <Icon name="search" size={18} />
            {t.scanner.manualTab}
          </button>
          <button
            type="button"
            className={`m3-chip ${mode === 'custom' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setMode('custom');
            }}
          >
            <Icon name="edit_note" size={18} />
            {t.scanner.customTab}
          </button>
        </div>
      </div>

      {/* Batch Queue Banner */}
      {batchQueue.length > 0 && (
        <div
          className="m3-card-tonal"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: 14 }}>
            <Icon name="library_add" size={20} style={{ marginRight: 8 }} />
            {formatText(t.scanner.batchQueue, { count: batchQueue.length })}
          </div>
          <button
            type="button"
            className="m3-pill-btn primary"
            onClick={() => {
              onAddBooks(batchQueue);
              setBatchQueue([]);
            }}
          >
            {t.scanner.addAllBatch}
          </button>
        </div>
      )}

      {/* Camera Viewfinder */}
      {mode === 'camera' && (
        <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 10',
              borderRadius: 24,
              overflow: 'hidden',
              background: '#161311',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* Expressive Scan Frame Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: '20% 14%',
                border: '3px solid var(--md-primary-container)',
                borderRadius: 20,
                boxShadow: '0 0 0 999px rgba(0,0,0,0.38)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {cameraError && (
            <div style={{ color: 'var(--md-error)', fontSize: 13.5, fontWeight: 500 }}>
              {cameraError}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ fontSize: 12.5, color: 'var(--md-on-surface-variant)' }}>
              {t.scanner.cameraHint}
            </span>
            <button
              type="button"
              className="m3-pill-btn tonal"
              onClick={cameraActive ? stopCamera : startCamera}
            >
              <Icon name={cameraActive ? 'videocam_off' : 'videocam'} size={18} />
              {cameraActive ? t.scanner.stopCamera : t.scanner.startCamera}
            </button>
          </div>
        </div>
      )}

      {/* Manual ISBN / Title Lookup */}
      {(mode === 'manual' || mode === 'camera') && (
        <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(query);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              type="text"
              className="m3-input"
              placeholder={t.scanner.isbnPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="m3-pill-btn primary" disabled={loading}>
              <Icon name="search" size={18} />
              {t.scanner.lookupButton}
            </button>
          </form>

          {/* Quick Demo ISBN chips */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--md-on-surface-variant)', marginBottom: 8 }}>
              {t.scanner.quickDemoTitle}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SAMPLE_ISBNS.map((sample) => (
                <button
                  key={sample.isbn}
                  type="button"
                  className="m3-chip"
                  onClick={() => {
                    setQuery(sample.isbn);
                    handleLookup(sample.isbn);
                  }}
                >
                  <Icon name="qr_code_2" size={16} />
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6 }}>
              <WavyProgressIndicator />
              <span style={{ fontSize: 13, color: 'var(--md-on-surface-variant)' }}>
                {t.scanner.searching}
              </span>
            </div>
          )}

          {feedback && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 18,
                background: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {feedback}
            </div>
          )}

          {/* Results */}
          {results.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <WavyDivider />
              <div style={{ fontWeight: 700, fontSize: 15 }}>{t.scanner.foundResults}</div>
              {results.map((res, idx) => {
                const alreadyAdded = Boolean(res.isbn && existingIsbns.has(normalizeIsbn(res.isbn)));
                return (
                  <div
                    key={`${res.isbn}-${idx}`}
                    className="m3-card-tonal"
                    style={{ display: 'flex', gap: 14, alignItems: 'center' }}
                  >
                    <div
                      style={{
                        width: 54,
                        height: 80,
                        borderRadius: 10,
                        overflow: 'hidden',
                        background: 'var(--md-primary-container)',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {res.coverUrl ? (
                        <img
                          src={res.coverUrl}
                          alt={res.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <Icon name="menu_book" size={24} />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.25 }}>
                        {res.title}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--md-on-surface-variant)', marginTop: 2 }}>
                        {res.authors.join(', ')}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--md-on-surface-variant)', marginTop: 4 }}>
                        {[res.publishedYear, `${res.pageCount} S.`, res.isbn].filter(Boolean).join(' · ')}
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`m3-pill-btn ${alreadyAdded ? 'ghost' : 'primary'}`}
                      onClick={() => handleAddLookupResult(res)}
                      style={{ flexShrink: 0 }}
                    >
                      <Icon name={alreadyAdded ? 'check' : 'add'} size={18} />
                      {alreadyAdded ? t.scanner.alreadyInShelf : t.scanner.addToShelf}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ fontSize: 11.5, color: 'var(--md-on-surface-variant)', opacity: 0.85 }}>
            {t.scanner.sourceBadge}
          </div>
        </div>
      )}

      {/* Custom Manual Book Entry */}
      {mode === 'custom' && (
        <form onSubmit={handleSaveCustomBook} className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 20 }}>{t.scanner.customBookTitle}</h3>

          <input
            className="m3-input"
            required
            placeholder={t.scanner.fieldTitle}
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
          />
          <input
            className="m3-input"
            required
            placeholder={t.scanner.fieldAuthor}
            value={customAuthor}
            onChange={(e) => setCustomAuthor(e.target.value)}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              className="m3-input"
              placeholder={t.scanner.fieldIsbn}
              value={customIsbn}
              onChange={(e) => setCustomIsbn(e.target.value)}
            />
            <input
              className="m3-input"
              type="number"
              min={20}
              max={2500}
              placeholder={t.scanner.fieldPages}
              value={customPages}
              onChange={(e) => setCustomPages(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              className="m3-input"
              placeholder={t.scanner.fieldPublisher}
              value={customPublisher}
              onChange={(e) => setCustomPublisher(e.target.value)}
            />
            <input
              className="m3-input"
              placeholder={t.scanner.fieldYear}
              value={customYear}
              onChange={(e) => setCustomYear(e.target.value)}
            />
          </div>
          <input
            className="m3-input"
            placeholder={t.scanner.fieldShelf}
            value={targetShelf}
            onChange={(e) => setTargetShelf(e.target.value)}
          />
          <textarea
            className="m3-input"
            rows={3}
            placeholder={t.scanner.fieldDescription}
            value={customDesc}
            onChange={(e) => setCustomDesc(e.target.value)}
          />

          <button type="submit" className="m3-pill-btn primary">
            <Icon name="bookmark_add" size={19} />
            {t.scanner.saveCustomBook}
          </button>

          {feedback && (
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--md-primary)' }}>
              {feedback}
            </div>
          )}
        </form>
      )}
    </div>
  );
};
