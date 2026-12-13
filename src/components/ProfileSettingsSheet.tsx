import React, { useState } from 'react';
import type { Book, Language, UserProfile } from '../types/models';
import { getTranslations } from '../i18n/translations';
import {
  APP_VERSION,
  checkForGithubUpdate,
  type AppUpdateInfo,
} from '../services/updateChecker';
import { Icon, WavyDivider } from './M3Expressive';

interface ProfileSettingsSheetProps {
  language: Language;
  profile: UserProfile;
  books: Book[];
  onClose: () => void;
  onChangeLanguage: (lang: Language) => void;
  onSaveProfile: (next: UserProfile) => void;
  onImportBooks: (books: Book[]) => void;
  onUpdateFound?: (update: AppUpdateInfo) => void;
}

const AVATAR_EMOJIS = [
  '📚', '📖', '🦊', '🦉', '🐱', '🐻', '🦌', '🐉', '🦋', '🐝',
  '☕', '🍵', '🕯️', '🪴', '🌿', '🌻', '🍄', '🌙', '⭐', '✨',
  '🔮', '🖋️', '🎨', '🎵', '📷', '🧭', '🪐', '🏰', '🧶', '👓',
];

const AVATAR_COLORS = [
  // Rich & vibrant tones
  '#B85C38',
  '#2D6A4F',
  '#1D3557',
  '#7A2E3A',
  '#D49A2A',
  '#4A346B',
  '#4A3228',
  '#2B2D34',
  // Gradients
  'linear-gradient(135deg, #F2994A, #B85C38)',
  'linear-gradient(135deg, #2D6A4F, #457B9D)',
  'linear-gradient(135deg, #5B427A, #1D3557)',
  'linear-gradient(135deg, #C85A7C, #F2A679)',
  // Soft pastels
  '#FFDBCD',
  '#D8ECE3',
  '#DCE7FF',
  '#FBE8BD',
  '#FFD8E4',
  '#E6D8C3',
];

export const ProfileSettingsSheet: React.FC<ProfileSettingsSheetProps> = ({
  language,
  profile,
  books,
  onClose,
  onChangeLanguage,
  onSaveProfile,
  onImportBooks,
  onUpdateFound,
}) => {
  const t = getTranslations(language);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarEmoji, setAvatarEmoji] = useState(profile.avatarEmoji);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [readingGoal, setReadingGoal] = useState(String(profile.readingGoalPerYear));
  const [updateCheckStatus, setUpdateCheckStatus] = useState<string | null>(null);

  const handleManualUpdateCheck = async () => {
    setUpdateCheckStatus(language === 'de' ? 'Prüfe GitHub Releases…' : 'Checking GitHub Releases…');
    const info = await checkForGithubUpdate();
    if (info) {
      onUpdateFound?.(info);
    } else {
      setUpdateCheckStatus(
        language === 'de'
          ? `Du nutzt die aktuelle Version v${APP_VERSION}.`
          : `You are on the latest version v${APP_VERSION}.`
      );
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      displayName: displayName.trim() || profile.displayName,
      bio: bio.trim(),
      avatarEmoji,
      avatarColor,
      readingGoalPerYear: Math.max(1, parseInt(readingGoal, 10) || 24),
    });
    onClose();
  };

  const handleExport = () => {
    const payload = JSON.stringify({ profile, books }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exlibris-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.books)) {
          onImportBooks(parsed.books as Book[]);
          onClose();
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-label={t.profile.title}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 23 }}>{t.profile.title}</h2>
          <button type="button" className="m3-icon-btn" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Language Switch */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{t.profile.language}</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`m3-chip ${language === 'de' ? 'active' : ''}`}
              onClick={() => onChangeLanguage('de')}
            >
              🇩🇪 Deutsch
            </button>
            <button
              type="button"
              className={`m3-chip ${language === 'en' ? 'active' : ''}`}
              onClick={() => onChangeLanguage('en')}
            >
              🇬🇧 English
            </button>
          </div>
        </div>

        <WavyDivider style={{ marginBottom: 16 }} />

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="m3-expressive-avatar" style={{ background: avatarColor }}>
              {avatarEmoji}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {AVATAR_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setAvatarEmoji(em)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 12,
                      border: avatarEmoji === em ? '2px solid var(--md-primary)' : '1px solid var(--md-outline-variant)',
                      background: 'var(--md-surface-low)',
                      fontSize: 17,
                      cursor: 'pointer',
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                {AVATAR_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setAvatarColor(col)}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      background: col,
                      border:
                        avatarColor === col
                          ? '2.5px solid var(--md-primary)'
                          : '1.5px solid rgba(0,0,0,0.18)',
                      cursor: 'pointer',
                      boxShadow: avatarColor === col ? '0 0 0 2px var(--md-surface)' : undefined,
                    }}
                    aria-label={col}
                  />
                ))}
                <input
                  type="color"
                  value={avatarColor.startsWith('#') ? avatarColor : '#B85C38'}
                  onChange={(e) => setAvatarColor(e.target.value)}
                  title="Eigene Farbe wählen"
                  style={{
                    width: 26,
                    height: 26,
                    padding: 0,
                    border: '1.5px solid var(--md-outline)',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    background: 'transparent',
                  }}
                />
              </div>
            </div>
          </div>

          <label style={{ fontSize: 12.5, fontWeight: 600 }}>
            {t.profile.displayName}
            <input
              className="m3-input"
              style={{ marginTop: 4 }}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </label>

          <label style={{ fontSize: 12.5, fontWeight: 600 }}>
            {t.profile.bio}
            <input
              className="m3-input"
              style={{ marginTop: 4 }}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </label>

          <label style={{ fontSize: 12.5, fontWeight: 600 }}>
            {t.profile.readingGoal}
            <input
              className="m3-input"
              type="number"
              min={1}
              max={500}
              style={{ marginTop: 4 }}
              value={readingGoal}
              onChange={(e) => setReadingGoal(e.target.value)}
            />
          </label>

          <button type="submit" className="m3-pill-btn primary" style={{ marginTop: 4 }}>
            <Icon name="check" size={18} />
            {t.profile.save}
          </button>
        </form>

        <WavyDivider style={{ margin: '18px 0' }} />

        {/* Backup Export / Import */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <button type="button" className="m3-pill-btn tonal" onClick={handleExport}>
            <Icon name="download" size={18} />
            {t.profile.exportData}
          </button>
          <label className="m3-pill-btn outlined" style={{ cursor: 'pointer' }}>
            <Icon name="upload" size={18} />
            {t.profile.importData}
            <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>

        {/* Version & GitHub Update Check */}
        <div
          className="m3-card-tonal"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 14,
          }}
        >
          <div style={{ fontSize: 13 }}>
            <strong>ExLibris v{APP_VERSION}</strong>
            {updateCheckStatus && (
              <div style={{ fontSize: 12, color: 'var(--md-on-surface-variant)', marginTop: 2 }}>
                {updateCheckStatus}
              </div>
            )}
          </div>
          <button type="button" className="m3-chip" onClick={handleManualUpdateCheck}>
            <Icon name="system_update" size={16} />
            {language === 'de' ? 'Nach Updates suchen' : 'Check for updates'}
          </button>
        </div>

        {/* Legal & Data Sources */}
        <div className="m3-card-tonal" style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--md-on-surface-variant)' }}>
          <div style={{ fontWeight: 700, color: 'var(--md-on-surface)', marginBottom: 4 }}>
            {t.profile.legalTitle}
          </div>
          {t.profile.legalText}
        </div>
      </div>
    </div>
  );
};
