import React, { useEffect, useMemo, useState } from 'react';
import type {
  AppThemeId,
  Book,
  FriendProfile,
  Language,
  NavTab,
  ReadingStatus,
  SortOption,
  UserProfile,
} from './types/models';
import {
  createInitialUserProfile,
  INITIAL_STARTER_BOOKS,
} from './data/demoData';
import { formatText, getTranslations } from './i18n/translations';
import { normalizeIsbn } from './services/bookApi';
import { isFirebaseConfigured, syncLibraryToFirebase } from './services/firebaseSync';
import { BookshelfView } from './components/BookshelfView';
import { BookDetailSheet } from './components/BookDetailSheet';
import { IsbnScannerView } from './components/IsbnScannerView';
import { ShelfStudioView } from './components/ShelfStudioView';
import { FriendsView } from './components/FriendsView';
import { ProfileSettingsSheet } from './components/ProfileSettingsSheet';
import { UpdateModal } from './components/UpdateModal';
import { Icon, WavyDivider, WavyProgressIndicator } from './components/M3Expressive';
import { checkForGithubUpdate, type AppUpdateInfo } from './services/updateChecker';

const STORAGE_KEYS = {
  books: 'exlibris_books_v1',
  profile: 'exlibris_profile_v1',
  friends: 'exlibris_friends_v1',
  theme: 'exlibris_theme_v1',
  lang: 'exlibris_lang_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function hexToHue(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return h * 360;
}

export const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === 'de' || saved === 'en') return saved;
    return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
  });

  const [appTheme, setAppTheme] = useState<AppThemeId>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) as AppThemeId | null;
    return saved ?? 'parchment';
  });

  const [profile, setProfile] = useState<UserProfile>(() =>
    loadJson<UserProfile>(STORAGE_KEYS.profile, createInitialUserProfile())
  );
  const [books, setBooks] = useState<Book[]>(() =>
    loadJson<Book[]>(STORAGE_KEYS.books, INITIAL_STARTER_BOOKS).map((b) =>
      // Migrate any legacy 'wishlist' entries cleanly to 'unread'
      (b.readingStatus as string) === 'wishlist' ? { ...b, readingStatus: 'unread' } : b
    )
  );
  const [friends, setFriends] = useState<FriendProfile[]>(() =>
    loadJson<FriendProfile[]>(STORAGE_KEYS.friends, []).filter((f) => !f.isDemo)
  );

  const [activeTab, setActiveTab] = useState<NavTab>('shelf');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReadingStatus | 'all' | 'favorites'>('all');
  const [shelfFilter, setShelfFilter] = useState<string>('all');
  const [sortOption, setSortOption] = useState<SortOption>('rating');

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedFriendContext, setSelectedFriendContext] = useState<FriendProfile | null>(null);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [arrangeMode, setArrangeMode] = useState(false);
  const [availableUpdate, setAvailableUpdate] = useState<AppUpdateInfo | null>(null);

  // Automatic GitHub Release update check on app launch
  useEffect(() => {
    let mounted = true;
    checkForGithubUpdate().then((info) => {
      if (mounted && info) {
        setAvailableUpdate(info);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const t = getTranslations(language);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme);
    document.documentElement.lang = language;
    localStorage.setItem(STORAGE_KEYS.theme, appTheme);
    localStorage.setItem(STORAGE_KEYS.lang, language);
  }, [appTheme, language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.friends, JSON.stringify(friends));
  }, [friends]);

  // Background sync to Firebase Spark if configured
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    const timer = setTimeout(() => {
      void syncLibraryToFirebase(profile, books);
    }, 1500);
    return () => clearTimeout(timer);
  }, [profile, books]);

  const existingIsbns = useMemo(
    () => new Set(books.map((b) => normalizeIsbn(b.isbn)).filter(Boolean)),
    [books]
  );

  const availableShelves = useMemo(() => {
    const names = Array.from(new Set(books.map((b) => b.shelfName).filter(Boolean)));
    return names.length > 0 ? names : ['Mein Regal'];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = books.filter((b) => {
      if (statusFilter === 'favorites') {
        if (!b.isFavorite) return false;
      } else if (statusFilter !== 'all' && b.readingStatus !== statusFilter) {
        return false;
      }
      if (shelfFilter !== 'all' && b.shelfName !== shelfFilter) return false;
      if (q) {
        const hay = `${b.title} ${b.authors.join(' ')} ${b.isbn} ${b.shelfName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortOption) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'author':
          return (a.authors[0] ?? '').localeCompare(b.authors[0] ?? '');
        case 'pages':
          return b.pageCount - a.pageCount;
        case 'color':
          return hexToHue(a.spine.backgroundColor) - hexToHue(b.spine.backgroundColor);
        case 'recent':
          return b.addedAt.localeCompare(a.addedAt);
        case 'rating':
        default: {
          // Favorites and 5-star books appear first, then 4, 3, 2, 1, 0 stars
          const scoreA = a.isFavorite ? Math.max(5, a.rating) : a.rating;
          const scoreB = b.isFavorite ? Math.max(5, b.rating) : b.rating;
          if (scoreB !== scoreA) return scoreB - scoreA;
          // Within the top tier (5 stars / favorites), gently prioritize explicit favorites
          if (Boolean(b.isFavorite) !== Boolean(a.isFavorite)) {
            return b.isFavorite ? 1 : -1;
          }
          return b.rating - a.rating || b.addedAt.localeCompare(a.addedAt);
        }
      }
    });
  }, [books, searchText, statusFilter, shelfFilter, sortOption]);

  const finishedCount = useMemo(
    () => books.filter((b) => b.readingStatus === 'finished').length,
    [books]
  );

  const goalPercent = Math.min(
    100,
    Math.round((finishedCount / Math.max(1, profile.readingGoalPerYear)) * 100)
  );

  const handleAddBooks = (newBooks: Book[]) => {
    setBooks((prev) => [...newBooks, ...prev]);
  };

  const handleUpdateBook = (updated: Book) => {
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setSelectedBook(updated);
  };

  const handleDeleteBook = (bookId: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
  };

  const handleCopyFriendBookToShelf = (friendBook: Book) => {
    const copy: Book = {
      ...friendBook,
      id: `copy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      readingStatus: 'unread',
      readingProgress: 0,
      rating: 0,
      isFavorite: false,
      notes: '',
      shelfName: friendBook.shelfName || (language === 'de' ? 'Mein Regal' : 'My Shelf'),
      isPrivate: false,
      addedAt: new Date().toISOString(),
    };
    setBooks((prev) => [copy, ...prev]);
  };

  const activeBookPool = selectedFriendContext ? selectedFriendContext.books : books;
  const otherBooksByAuthor = useMemo(() => {
    if (!selectedBook || !selectedBook.authors[0]) return [];
    const mainAuthor = selectedBook.authors[0].toLowerCase();
    return activeBookPool.filter(
      (b) =>
        b.id !== selectedBook.id &&
        b.authors.some((a) => a.toLowerCase() === mainAuthor)
    );
  }, [selectedBook, activeBookPool]);

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              background: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 14px -5px var(--md-primary)',
            }}
          >
            <Icon name="auto_stories" filled size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1.05 }}>{t.appName}</h1>
            <span style={{ fontSize: 11.5, color: 'var(--md-on-surface-variant)' }}>
              {t.tagline}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="m3-chip"
            onClick={() => setLanguage((l) => (l === 'de' ? 'en' : 'de'))}
            style={{ padding: '7px 12px', fontSize: 12 }}
            aria-label="Toggle language"
          >
            {language.toUpperCase()}
          </button>
          <button
            type="button"
            className="m3-icon-btn"
            onClick={() => setShowProfileSettings(true)}
            aria-label={t.profile.title}
          >
            <Icon name="tune" size={21} />
          </button>
        </div>
      </header>

      {/* TAB 1: MY BOOKSHELF */}
      {activeTab === 'shelf' && (
        <main style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* User Profile & Reading Goal Hero Card */}
          <section className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <button
                type="button"
                onClick={() => setShowProfileSettings(true)}
                className="m3-expressive-avatar"
                style={{
                  background: profile.avatarColor,
                  border: 'none',
                  cursor: 'pointer',
                }}
                aria-label={t.profile.title}
              >
                {profile.avatarEmoji}
              </button>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: 22 }}>{profile.displayName}</h2>
                  <button
                    type="button"
                    className="m3-chip active"
                    onClick={() => setActiveTab('friends')}
                    style={{ padding: '4px 10px', fontSize: 11.5 }}
                  >
                    <Icon name="qr_code" size={14} />
                    {profile.userCode}
                  </button>
                </div>
                {profile.bio && (
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: 13,
                      color: 'var(--md-on-surface-variant)',
                    }}
                  >
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Expressive Wavy Reading Goal */}
            <div className="m3-card-tonal" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 600 }}>
                <span>
                  {formatText(t.shelf.readingGoal, { year: new Date().getFullYear() })}
                </span>
                <span style={{ color: 'var(--md-primary)' }}>
                  {finishedCount} / {profile.readingGoalPerYear} ·{' '}
                  {formatText(t.shelf.booksCount, { count: books.length })}
                </span>
              </div>
              <WavyProgressIndicator value={goalPercent} />
            </div>

            {/* Search + Sort Row */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                <input
                  type="search"
                  className="m3-input"
                  placeholder={t.shelf.searchPlaceholder}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ paddingLeft: 42 }}
                />
                <Icon
                  name="search"
                  size={19}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--md-on-surface-variant)',
                  }}
                />
              </div>

              <select
                className="m3-input"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                style={{ width: 'auto', minWidth: 160, cursor: 'pointer', fontWeight: 600 }}
                aria-label="Sort books"
              >
                <option value="rating">{t.shelf.sortRating}</option>
                <option value="recent">{t.shelf.sortRecent}</option>
                <option value="title">{t.shelf.sortTitle}</option>
                <option value="author">{t.shelf.sortAuthor}</option>
                <option value="color">{t.shelf.sortColor}</option>
                <option value="pages">{t.shelf.sortPages}</option>
              </select>
            </div>

            {/* Filter Chips: Status + Favorites */}
            <div style={{ display: 'flex', gap: 7, overflowX: 'auto', paddingBottom: 2 }} className="no-scrollbar">
              {(
                [
                  ['all', t.shelf.allStatus],
                  ['favorites', t.shelf.statusFavorites],
                  ['reading', t.shelf.statusReading],
                  ['finished', t.shelf.statusFinished],
                  ['unread', t.shelf.statusUnread],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`m3-chip ${statusFilter === id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(id)}
                >
                  {id === 'favorites' && <Icon name="favorite" filled={statusFilter === 'favorites'} size={15} />}
                  {label}
                </button>
              ))}
            </div>

            {availableShelves.length > 1 && (
              <div style={{ display: 'flex', gap: 7, overflowX: 'auto' }} className="no-scrollbar">
                <button
                  type="button"
                  className={`m3-chip ${shelfFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setShelfFilter('all')}
                >
                  {t.shelf.allShelves}
                </button>
                {availableShelves.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`m3-chip ${shelfFilter === s ? 'active' : ''}`}
                    onClick={() => setShelfFilter(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Subtle Hint + Quick Shelf-Type Switcher */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              padding: '0 4px',
            }}
          >
            <span style={{ fontSize: 12.5, color: 'var(--md-on-surface-variant)' }}>
              {formatText(t.shelf.showingBooks, {
                shown: filteredBooks.length,
                total: books.length,
              })}{' '}
              · {t.shelf.tapBookHint}
            </span>

            <button
              type="button"
              className={`m3-chip ${arrangeMode ? 'active' : ''}`}
              onClick={() => setArrangeMode((m) => !m)}
              style={{ fontSize: 12, padding: '6px 12px' }}
            >
              <Icon name={arrangeMode ? 'check' : 'open_with'} size={16} />
              {arrangeMode ? t.studio.arrangeDone : t.studio.arrangeButton}
            </button>
          </div>

          {/* Interactive Visual Bookshelf */}
          <BookshelfView
            books={filteredBooks}
            customization={profile.shelfCustomization}
            language={language}
            arrangeMode={arrangeMode}
            onUpdateDecorations={(decorations) =>
              setProfile((prev) => ({
                ...prev,
                shelfCustomization: { ...prev.shelfCustomization, decorations },
              }))
            }
            onSelectBook={(book) => {
              setSelectedFriendContext(null);
              setSelectedBook(book);
            }}
            rowLabel={(num) => formatText(t.shelf.rowLabel, { num })}
            emptyState={
              <div style={{ textAlign: 'center', padding: '44px 18px' }}>
                <div style={{ fontSize: 42, marginBottom: 8 }}>📚</div>
                <h3 style={{ margin: 0, fontSize: 21 }}>{t.shelf.emptyTitle}</h3>
                <p style={{ margin: '8px auto 18px', maxWidth: 340, fontSize: 13.5, color: 'var(--md-on-surface-variant)' }}>
                  {t.shelf.emptySubtitle}
                </p>
                <button
                  type="button"
                  className="m3-pill-btn primary"
                  onClick={() => setActiveTab('scan')}
                >
                  <Icon name="barcode_scanner" size={19} />
                  {t.shelf.scanFirstBook}
                </button>
              </div>
            }
          />

          <WavyDivider opacity={0.3} style={{ marginTop: 4 }} />
        </main>
      )}

      {/* TAB 2: ISBN SCANNER */}
      {activeTab === 'scan' && (
        <IsbnScannerView
          language={language}
          existingIsbns={existingIsbns}
          availableShelves={availableShelves}
          onAddBooks={(added) => {
            handleAddBooks(added);
          }}
        />
      )}

      {/* TAB 3: FRIENDS & USER CODES */}
      {activeTab === 'friends' && (
        <FriendsView
          language={language}
          profile={profile}
          books={books}
          friends={friends}
          onAddFriend={(f) => setFriends((prev) => [f, ...prev])}
          onUpdateFriend={(updated) =>
            setFriends((prev) => prev.map((f) => (f.uid === updated.uid ? updated : f)))
          }
          onRemoveFriend={(uid) => setFriends((prev) => prev.filter((f) => f.uid !== uid))}
          onInspectFriendBook={(book, friend) => {
            setSelectedFriendContext(friend);
            setSelectedBook(book);
          }}
        />
      )}

      {/* TAB 4: SHELF STUDIO */}
      {activeTab === 'studio' && (
        <ShelfStudioView
          language={language}
          appTheme={appTheme}
          customization={profile.shelfCustomization}
          onChangeAppTheme={setAppTheme}
          onChangeCustomization={(next) =>
            setProfile((prev) => ({ ...prev, shelfCustomization: next }))
          }
          onOpenArrangeInShelf={() => {
            setActiveTab('shelf');
            setArrangeMode(true);
          }}
        />
      )}

      {/* Floating Material 3 Expressive Bottom Navigation */}
      <nav className="floating-nav-wrap" aria-label="Main navigation">
        <div className="floating-nav">
          <button
            type="button"
            className={`nav-item ${activeTab === 'shelf' ? 'active' : ''}`}
            onClick={() => setActiveTab('shelf')}
          >
            <Icon name="shelves" filled={activeTab === 'shelf'} size={21} />
            <span>{t.nav.shelf}</span>
          </button>

          <button
            type="button"
            className={`nav-item scan-cta ${activeTab === 'scan' ? 'active' : ''}`}
            onClick={() => setActiveTab('scan')}
          >
            <Icon name="barcode_scanner" size={21} />
            <span>{t.nav.scan}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveTab('friends')}
          >
            <Icon name="group" filled={activeTab === 'friends'} size={21} />
            <span>{t.nav.friends}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'studio' ? 'active' : ''}`}
            onClick={() => setActiveTab('studio')}
          >
            <Icon name="palette" filled={activeTab === 'studio'} size={21} />
            <span>{t.nav.studio}</span>
          </button>
        </div>
      </nav>

      {/* Book Detail Modal */}
      {selectedBook && (
        <BookDetailSheet
          book={selectedBook}
          language={language}
          readOnly={Boolean(selectedFriendContext)}
          friendName={selectedFriendContext?.displayName}
          otherBooksByAuthor={otherBooksByAuthor}
          onClose={() => {
            setSelectedBook(null);
            setSelectedFriendContext(null);
          }}
          onUpdateBook={selectedFriendContext ? undefined : handleUpdateBook}
          onDeleteBook={selectedFriendContext ? undefined : handleDeleteBook}
          onCopyFriendBook={
            selectedFriendContext ? handleCopyFriendBookToShelf : undefined
          }
          alreadyInMyShelf={
            selectedFriendContext
              ? existingIsbns.has(normalizeIsbn(selectedBook.isbn))
              : false
          }
          onSelectOtherBook={(other) => setSelectedBook(other)}
        />
      )}

      {/* Profile & Settings Sheet */}
      {showProfileSettings && (
        <ProfileSettingsSheet
          language={language}
          profile={profile}
          books={books}
          onClose={() => setShowProfileSettings(false)}
          onChangeLanguage={setLanguage}
          onSaveProfile={setProfile}
          onImportBooks={(imported) => setBooks(imported)}
          onUpdateFound={(info) => {
            setShowProfileSettings(false);
            setAvailableUpdate(info);
          }}
        />
      )}

      {/* GitHub Release Update Modal */}
      {availableUpdate && (
        <UpdateModal
          update={availableUpdate}
          language={language}
          onDismiss={() => setAvailableUpdate(null)}
        />
      )}
    </div>
  );
};
