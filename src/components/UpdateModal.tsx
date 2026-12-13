import React from 'react';
import { Capacitor } from '@capacitor/core';
import type { Language } from '../types/models';
import type { AppUpdateInfo } from '../services/updateChecker';
import { Icon, WavyDivider } from './M3Expressive';

interface UpdateModalProps {
  update: AppUpdateInfo;
  language: Language;
  onDismiss: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  update,
  language,
  onDismiss,
}) => {
  const isNativeAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  const isDe = language === 'de';

  const handleInstall = () => {
    if (isNativeAndroid && update.apkDownloadUrl) {
      window.open(update.apkDownloadUrl, '_blank', 'noopener,noreferrer');
    } else if (update.apkDownloadUrl) {
      window.open(update.apkDownloadUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open(update.releasePageUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      <div className="sheet-panel" role="dialog" aria-modal="true" style={{ maxWidth: 460 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 18,
              background: 'var(--md-primary-container)',
              color: 'var(--md-on-primary-container)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="system_update" size={28} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: 22 }}>
              {isDe ? 'Neues Update verfügbar!' : 'New update available!'}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--md-on-surface-variant)', marginTop: 2 }}>
              v{update.currentVersion} → <strong>v{update.latestVersion}</strong>
            </div>
          </div>
        </div>

        <WavyDivider style={{ margin: '10px 0 14px' }} />

        {update.releaseNotes && (
          <div
            className="m3-card-tonal"
            style={{
              fontSize: 13.5,
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
              maxHeight: 200,
              overflowY: 'auto',
              marginBottom: 16,
            }}
          >
            {update.releaseNotes}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="m3-pill-btn ghost" onClick={onDismiss}>
            {isDe ? 'Später' : 'Later'}
          </button>
          <button type="button" className="m3-pill-btn primary" onClick={handleInstall}>
            <Icon name="download" size={18} />
            {isDe
              ? update.apkDownloadUrl
                ? 'Update installieren (APK)'
                : 'Release öffnen'
              : update.apkDownloadUrl
                ? 'Install update (APK)'
                : 'Open release'}
          </button>
        </div>
      </div>
    </div>
  );
};
