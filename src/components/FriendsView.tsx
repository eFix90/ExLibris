import React, { useState } from 'react';
import type { Book, FriendProfile, Language, UserProfile } from '../types/models';
import { formatText, getTranslations } from '../i18n/translations';
import {
  isFirebaseConfigured,
  lookupFriendByCodeInFirebase,
  syncLibraryToFirebase,
} from '../services/firebaseSync';
import { BookshelfView } from './BookshelfView';
import { Icon } from './M3Expressive';

interface FriendsViewProps {
  language: Language;
  profile: UserProfile;
  books: Book[];
  friends: FriendProfile[];
  onAddFriend: (friend: FriendProfile) => void;
  onUpdateFriend: (friend: FriendProfile) => void;
  onRemoveFriend: (uid: string) => void;
  onInspectFriendBook: (book: Book, friend: FriendProfile) => void;
}

export const FriendsView: React.FC<FriendsViewProps> = ({
  language,
  profile,
  books,
  friends,
  onAddFriend,
  onUpdateFriend,
  onRemoveFriend,
  onInspectFriendBook,
}) => {
  const t = getTranslations(language);
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [activeFriend, setActiveFriend] = useState<FriendProfile | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.userCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    const text = `ExLibris User-Code: ${profile.userCode}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ExLibris', text });
        return;
      } catch {
        // fallback to copy
      }
    }
    handleCopy();
  };

  const handleAddByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    setStatusMsg(null);

    if (clean === profile.userCode.toUpperCase()) {
      setStatusMsg(
        language === 'de'
          ? 'Das ist dein eigener User-Code.'
          : 'That is your own User Code.'
      );
      return;
    }

    if (friends.some((f) => f.userCode.toUpperCase() === clean)) {
      setStatusMsg(t.friends.alreadyFriend);
      return;
    }

    if (isFirebaseConfigured()) {
      setSearching(true);
      // Ensure our own profile & code are synced too
      void syncLibraryToFirebase(profile, books);
      const res = await lookupFriendByCodeInFirebase(clean);
      setSearching(false);
      if (res.status === 'found') {
        onAddFriend(res.friend);
        setStatusMsg(formatText(t.friends.friendAdded, { name: res.friend.displayName }));
        setCodeInput('');
        return;
      }
      if (res.status === 'self') {
        setStatusMsg(
          language === 'de'
            ? 'Das ist dein eigener User-Code.'
            : 'That is your own User Code.'
        );
        return;
      }
      if (res.status === 'error') {
        setStatusMsg(
          language === 'de'
            ? `Verbindungsfehler: ${res.message}`
            : `Connection error: ${res.message}`
        );
        return;
      }
    }

    setStatusMsg(
      language === 'de'
        ? 'Kein Nutzer mit diesem User-Code gefunden. Prüfe die Schreibweise und öffne die App kurz auf dem anderen Gerät.'
        : 'No user found for that User Code. Double-check the code and open the app briefly on the other device.'
    );
  };

  const handleVisitFriend = async (friend: FriendProfile) => {
    setActiveFriend(friend);
    if (isFirebaseConfigured()) {
      const fresh = await lookupFriendByCodeInFirebase(friend.userCode);
      if (fresh.status === 'found') {
        setActiveFriend(fresh.friend);
        onUpdateFriend(fresh.friend);
      }
    }
  };

  // Visiting a friend's full personalized bookshelf
  if (activeFriend) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            type="button"
            className="m3-pill-btn ghost"
            style={{ alignSelf: 'flex-start', padding: '8px 14px' }}
            onClick={() => setActiveFriend(null)}
          >
            <Icon name="arrow_back" size={18} />
            {t.friends.backToFriends}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              className="m3-expressive-avatar"
              style={{ background: activeFriend.avatarColor }}
            >
              {activeFriend.avatarEmoji}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: 0, fontSize: 23 }}>
                {formatText(t.friends.friendShelfHeader, { name: activeFriend.displayName })}
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--md-on-surface-variant)' }}>
                {activeFriend.bio}
              </p>
              <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="m3-chip active" style={{ cursor: 'default', padding: '4px 10px', fontSize: 12 }}>
                  {formatText(t.shelf.booksCount, { count: activeFriend.books.length })}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--md-primary)' }}>
                  {activeFriend.userCode}
                </span>
              </div>
            </div>
          </div>
        </div>

        <BookshelfView
          books={activeFriend.books}
          customization={activeFriend.shelfCustomization}
          language={language}
          onSelectBook={(book) => onInspectFriendBook(book, activeFriend)}
          rowLabel={(num) => formatText(t.shelf.rowLabel, { num })}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header + Your User Code Card */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 26 }}>{t.friends.title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--md-on-surface-variant)' }}>
            {t.friends.subtitle}
          </p>
        </div>

        <div
          style={{
            background: 'var(--md-primary-container)',
            color: 'var(--md-on-primary-container)',
            borderRadius: 24,
            padding: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85 }}>{t.friends.yourCodeTitle}</div>
            <div
              className="font-display"
              style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.06em', marginTop: 2 }}
            >
              {profile.userCode}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="m3-pill-btn primary" onClick={handleCopy}>
              <Icon name={copied ? 'check' : 'content_copy'} size={18} />
              {copied ? t.friends.copied : t.friends.copyCode}
            </button>
            <button type="button" className="m3-pill-btn ghost" onClick={handleShare}>
              <Icon name="share" size={18} />
              {t.friends.shareCode}
            </button>
          </div>
        </div>
      </div>

      {/* Add Friend by Code */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>{t.friends.addFriendTitle}</div>
        <form onSubmit={handleAddByCode} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="m3-input"
            placeholder="EXL-7K9M"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}
          />
          <button type="submit" className="m3-pill-btn primary" disabled={searching}>
            <Icon name="person_add" size={18} />
            {t.friends.addButton}
          </button>
        </form>

        {statusMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 16,
              background: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {statusMsg}
          </div>
        )}
      </div>

      {/* Friends List */}
      <div className="m3-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>
          {formatText(t.friends.yourFriends, { count: friends.length })}
        </div>

        {friends.length === 0 ? (
          <div
            className="m3-card-tonal"
            style={{
              textAlign: 'center',
              padding: '28px 16px',
              color: 'var(--md-on-surface-variant)',
              fontSize: 13.5,
              lineHeight: 1.5,
            }}
          >
            <Icon name="group_add" size={32} style={{ color: 'var(--md-primary)', marginBottom: 8 }} />
            <div>
              {language === 'de'
                ? 'Noch keine Freunde hinzugefügt. Teile deinen User-Code oder gib oben den Code eines Freundes ein.'
                : 'No friends added yet. Share your User Code or enter a friend\'s code above.'}
            </div>
          </div>
        ) : (
          friends.map((friend) => (
            <div
              key={friend.uid}
              className="m3-card-tonal"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 200 }}>
                <div
                  className="m3-expressive-avatar"
                  style={{ width: 52, height: 52, fontSize: 24, background: friend.avatarColor }}
                >
                  {friend.avatarEmoji}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{friend.displayName}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--md-on-surface-variant)', marginTop: 2 }}>
                    {friend.userCode} · {formatText(t.shelf.booksCount, { count: friend.books.length })}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="m3-pill-btn primary"
                  onClick={() => handleVisitFriend(friend)}
                >
                  <Icon name="shelves" size={18} />
                  {t.friends.visitShelf}
                </button>
                <button
                  type="button"
                  className="m3-icon-btn"
                  title={t.friends.removeFriend}
                  onClick={() => onRemoveFriend(friend.uid)}
                >
                  <Icon name="person_remove" size={19} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
