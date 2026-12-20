import { useEffect, useRef } from 'preact/hooks';
import type { Locale, Messages } from '../core/i18n';
import type { ThemePreference } from '../core/storage';
import { ShieldIcon } from './Icons';

interface SettingsModalProps {
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  themePref: ThemePreference;
  onChangeTheme: (next: ThemePreference) => void;
  messages: Messages;
  onClose: () => void;
}

export function SettingsModal({
  locale,
  onChangeLocale,
  themePref,
  onChangeTheme,
  messages,
  onClose,
}: SettingsModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [onClose]);

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={messages.settingsTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class="card modal-dialog" style={{ maxWidth: '420px', gap: '16px' }}>
        <div class="modal-header">
          <div class="modal-title">{messages.settingsTitle}</div>
          <button ref={closeBtnRef} type="button" class="btn btn-sm" onClick={onClose}>
            {messages.closeModal}
          </button>
        </div>

        <div class="field">
          <span class="field-label">{messages.langLabel}</span>
          <div class="segmented" role="group" aria-label={messages.langLabel}>
            <button
              type="button"
              class={locale === 'zh-Hant' ? 'active' : ''}
              aria-pressed={locale === 'zh-Hant'}
              onClick={() => onChangeLocale('zh-Hant')}
            >
              繁體中文
            </button>
            <button
              type="button"
              class={locale === 'en' ? 'active' : ''}
              aria-pressed={locale === 'en'}
              onClick={() => onChangeLocale('en')}
            >
              English
            </button>
          </div>
        </div>

        <div class="field">
          <span class="field-label">{messages.themeLabel}</span>
          <div class="segmented cols-3" role="group" aria-label={messages.themeLabel}>
            <button
              type="button"
              class={themePref === 'system' ? 'active' : ''}
              aria-pressed={themePref === 'system'}
              onClick={() => onChangeTheme('system')}
            >
              {messages.themeSystem}
            </button>
            <button
              type="button"
              class={themePref === 'light' ? 'active' : ''}
              aria-pressed={themePref === 'light'}
              onClick={() => onChangeTheme('light')}
            >
              {messages.themeLight}
            </button>
            <button
              type="button"
              class={themePref === 'dark' ? 'active' : ''}
              aria-pressed={themePref === 'dark'}
              onClick={() => onChangeTheme('dark')}
            >
              {messages.themeDark}
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            paddingTop: '10px',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div class="privacy-badge" style={{ width: 'fit-content' }}>
            <ShieldIcon size={14} />
            <span>{messages.privacyBadge}</span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {messages.settingsPrivacyNote}
          </div>
        </div>
      </div>
    </div>
  );
}
