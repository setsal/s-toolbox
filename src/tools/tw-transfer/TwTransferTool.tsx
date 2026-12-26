import { useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../../core/i18n';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CopyIcon,
  DownloadIcon,
  TrashIcon,
  UploadIcon,
} from '../../shell/Icons';
import { Toast } from '../../shell/Toast';
import { findBankByCode, TAIWAN_BANKS } from './banks';
import { buildSharePayload, decodeShareData, encodeShareData, unpackSharePayload } from './codec';
import { exportTransferCardPng } from './exportCard';
import { buildTwqrPayload, decodeQrFromFile, parseTwqrPayload, renderQrToDataUrl } from './qr';
import { loadTransferBook, saveTransferBook } from './storage';
import { getTwTransferStrings } from './strings';
import type { TransferAccount, TransferBookState } from './types';

function formatAccountDisplay(raw: string): string {
  const digits = raw.replace(/\s+/g, '');
  if (!/^\d{6,}$/.test(digits)) return raw;
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function QrPreview({ payload, size = 112 }: { payload: string; size?: number }) {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    renderQrToDataUrl(payload, size * 2)
      .then((url) => {
        if (!cancelled) setSrc(url);
      })
      .catch(() => {
        if (!cancelled) setSrc('');
      });
    return () => {
      cancelled = true;
    };
  }, [payload, size]);

  if (!src) return <div class="twt-qr-placeholder" style={{ width: `${size}px`, height: `${size}px` }} />;
  return (
    <img
      src={src}
      alt="TWQR"
      width={size}
      height={size}
      class="twt-qr-img"
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}

interface AccountFormState {
  id: string | null;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  label: string;
  customQrPayload: string;
  includeQr: boolean;
}

const EMPTY_FORM: AccountFormState = {
  id: null,
  bankCode: '',
  bankName: '',
  accountNumber: '',
  label: '',
  customQrPayload: '',
  includeQr: true,
};

function getShareParamFromLocation(): string | null {
  const hash = window.location.hash;
  if (hash) {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const queryPart = raw.includes('?') ? raw.slice(raw.indexOf('?') + 1) : raw;
    const hashParams = new URLSearchParams(queryPart);
    const fromHash = hashParams.get('d');
    if (fromHash !== null) return fromHash;
  }
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get('d');
}

export function TwTransferTool({ messages }: { messages: Messages }) {
  const t = getTwTransferStrings(messages.locale);

  const [book, setBook] = useState<TransferBookState>(() => loadTransferBook());
  const [shareParam, setShareParam] = useState<string | null>(() => getShareParamFromLocation());
  const [sharedBook, setSharedBook] = useState<TransferBookState | null>(null);
  const [shareError, setShareError] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AccountFormState>(EMPTY_FORM);
  const [qrStatus, setQrStatus] = useState<{ kind: 'idle' | 'loading' | 'ok' | 'err'; text?: string }>({
    kind: 'idle',
  });
  const [draggingQr, setDraggingQr] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [zoomAccount, setZoomAccount] = useState<TransferAccount | null>(null);

  const qrInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const zoomCloseBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!zoomAccount) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    zoomCloseBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomAccount(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [zoomAccount]);

  useEffect(() => {
    saveTransferBook(book);
  }, [book]);

  useEffect(() => {
    const onLocationChange = () => {
      setShareParam(getShareParamFromLocation());
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    if (!shareParam) {
      setSharedBook(null);
      setShareError(false);
      return;
    }
    let cancelled = false;
    decodeShareData(shareParam).then((decoded) => {
      if (cancelled) return;
      if (decoded) {
        setSharedBook(unpackSharePayload(decoded));
        setShareError(false);
      } else {
        setSharedBook(null);
        setShareError(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [shareParam]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const copyText = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through to textarea fallback
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } else {
      showToast(messages.copyFailedMsg);
    }
  };

  const handleQrFile = async (file: File | undefined) => {
    if (!file) return;
    setQrStatus({ kind: 'loading', text: t.qrDecoding });
    try {
      const payload = await decodeQrFromFile(file);
      if (payload) {
        const parsed = parseTwqrPayload(payload);
        if (parsed) {
          const matchedBank = findBankByCode(parsed.bankCode);
          setForm((prev) => ({
            ...prev,
            bankCode: parsed.bankCode,
            bankName: matchedBank?.name || prev.bankName,
            accountNumber: parsed.accountNumber,
            customQrPayload: '',
            includeQr: true,
          }));
          setQrStatus({
            kind: 'ok',
            text: parsed.hasExpiryParam ? t.qrDecodedNoExpiry : t.qrDecodedAutoFilled,
          });
        } else {
          setForm((prev) => ({
            ...prev,
            customQrPayload: payload,
            includeQr: true,
          }));
          setQrStatus({ kind: 'ok', text: t.qrDecodedOk });
        }
      } else {
        setQrStatus({ kind: 'err', text: t.qrDecodeFail });
      }
    } catch {
      setQrStatus({ kind: 'err', text: t.qrDecodeFail });
    }
  };

  const handleBankSelect = (selectedCode: string) => {
    const matched = findBankByCode(selectedCode);
    setForm((prev) => ({
      ...prev,
      bankCode: selectedCode,
      bankName: matched ? matched.name : prev.bankName,
      customQrPayload: '',
    }));
  };

  const openAddForm = () => {
    setForm(EMPTY_FORM);
    setQrStatus({ kind: 'idle' });
    setFormOpen(true);
  };

  const openEditForm = (acc: TransferAccount) => {
    const standardQr = buildTwqrPayload(acc.bankCode, acc.accountNumber);
    const hasCustom = Boolean(acc.qrPayload && acc.qrPayload !== standardQr);
    setForm({
      id: acc.id,
      bankCode: acc.bankCode,
      bankName: acc.bankName,
      accountNumber: acc.accountNumber,
      label: acc.label || '',
      customQrPayload: hasCustom ? acc.qrPayload || '' : '',
      includeQr: Boolean(acc.qrPayload),
    });
    setQrStatus({ kind: 'idle' });
    setFormOpen(true);
  };

  const previewQrPayload = !form.includeQr
    ? ''
    : form.customQrPayload.trim() ||
      (form.bankCode.trim() && form.accountNumber.trim()
        ? buildTwqrPayload(form.bankCode, form.accountNumber)
        : '');

  const handleSaveForm = (e: Event) => {
    e.preventDefault();
    const code = form.bankCode.trim();
    const accNum = form.accountNumber.trim();
    if (!code || !accNum) {
      showToast(t.needRequiredFields);
      return;
    }
    const resolvedName = form.bankName.trim() || findBankByCode(code)?.name || '';
    const finalQr = !form.includeQr
      ? undefined
      : form.customQrPayload.trim() || buildTwqrPayload(code, accNum);

    const nextItem: TransferAccount = {
      id: form.id || crypto.randomUUID(),
      bankCode: code,
      bankName: resolvedName,
      accountNumber: accNum,
      label: form.label.trim() || undefined,
      qrPayload: finalQr,
      selected: true,
    };

    setBook((prev) => {
      if (form.id) {
        return {
          ...prev,
          accounts: prev.accounts.map((a) => (a.id === form.id ? { ...nextItem, selected: a.selected } : a)),
        };
      }
      return {
        ...prev,
        accounts: [...prev.accounts, nextItem],
      };
    });

    setFormOpen(false);
    setForm(EMPTY_FORM);
  };

  const toggleSelect = (id: string) => {
    setBook((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === id ? { ...a, selected: a.selected === false } : a)),
    }));
  };

  const toggleSelectAll = () => {
    const allSelected = book.accounts.every((a) => a.selected !== false);
    setBook((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => ({ ...a, selected: !allSelected })),
    }));
  };

  const moveAccount = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= book.accounts.length) return;
    setBook((prev) => {
      const next = [...prev.accounts];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, accounts: next };
    });
  };

  const deleteAccount = (id: string) => {
    setBook((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }));
  };

  const selectedAccounts = book.accounts.filter((a) => a.selected !== false);

  const handleExportPng = async (targetBook: TransferBookState, targetAccounts: TransferAccount[]) => {
    if (targetAccounts.length === 0) {
      showToast(t.needSelected);
      return;
    }
    setExporting(true);
    try {
      await exportTransferCardPng({
        title: targetBook.title || t.pageTitle,
        note: targetBook.note || undefined,
        accounts: targetAccounts,
        footerText: t.footerCardText,
        noQrText: t.noQr,
      });
    } finally {
      setExporting(false);
    }
  };

  const buildShareUrl = async (): Promise<string | null> => {
    if (selectedAccounts.length === 0) {
      showToast(t.needSelected);
      return null;
    }
    const payload = buildSharePayload(book.title, book.note, selectedAccounts);
    const encoded = await encodeShareData(payload);
    const base = `${window.location.origin}/tw-transfer`;
    return `${base}#d=${encoded}`;
  };

  const handleCopyShareUrl = async () => {
    const url = await buildShareUrl();
    if (!url) return;
    const ok = await copyText(url);
    if (ok) {
      showToast(t.shareCopied(url.length));
    } else {
      showToast(messages.copyFailedMsg);
    }
  };

  const handlePreviewShare = async () => {
    const url = await buildShareUrl();
    if (!url) return;
    const hashIdx = url.indexOf('#');
    if (hashIdx !== -1) {
      window.location.hash = url.slice(hashIdx);
    }
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(book, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tw-transfer-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<TransferBookState>;
      if (!Array.isArray(parsed.accounts)) throw new Error('Invalid');
      const imported: TransferAccount[] = parsed.accounts
        .filter((a) => a && typeof a.bankCode === 'string' && typeof a.accountNumber === 'string')
        .map((a) => ({
          id: typeof a.id === 'string' && a.id ? a.id : crypto.randomUUID(),
          bankCode: a.bankCode.trim(),
          bankName: (a.bankName || findBankByCode(a.bankCode)?.name || '').trim(),
          accountNumber: a.accountNumber.trim(),
          label: a.label?.trim() || undefined,
          qrPayload: a.qrPayload !== undefined ? a.qrPayload.trim() || undefined : buildTwqrPayload(a.bankCode, a.accountNumber),
          selected: a.selected !== false,
        }));
      setBook({
        title: typeof parsed.title === 'string' ? parsed.title : book.title,
        note: typeof parsed.note === 'string' ? parsed.note : book.note,
        accounts: imported,
      });
      showToast(t.importSuccess(imported.length));
    } catch {
      showToast(t.importFail);
    }
  };

  const exitSharedMode = () => {
    history.replaceState(null, '', '/tw-transfer');
    setShareParam(null);
  };

  // --- Shared View Mode ---
  if (shareParam !== null) {
    return (
      <div class="twt-container">
        <Toast message={toast} />
        <div class="twt-shared-topbar">
          <span class="twt-badge">{t.sharedBadge}</span>
          <button type="button" class="btn btn-sm" onClick={exitSharedMode}>
            {t.backToManage}
          </button>
        </div>

        {shareError ? (
          <div class="card twt-empty">
            <p>{t.invalidShareLink}</p>
            <button type="button" class="btn btn-primary" onClick={exitSharedMode}>
              {t.backToManage}
            </button>
          </div>
        ) : sharedBook ? (
          <>
            <div class="twt-shared-header">
              <h2 class="twt-shared-title">{sharedBook.title || t.pageTitle}</h2>
              {sharedBook.note && <p class="twt-shared-note">{sharedBook.note}</p>}
            </div>

            <div class="twt-notice" role="note">
              <div class="twt-notice-title">{t.noticeShareTitle}</div>
              <div class="twt-notice-body">{t.noticeShareBody}</div>
            </div>

            <div class="twt-grid">
              {sharedBook.accounts.map((acc) => (
                <article key={acc.id} class="card twt-card">
                  <div class="twt-card-head">
                    <span class="twt-code-pill">{acc.bankCode}</span>
                    <span class="twt-bank-name">{acc.bankName || '—'}</span>
                    {acc.label && <span class="twt-tag-pill">{acc.label}</span>}
                  </div>

                  <div class="twt-account-num">{formatAccountDisplay(acc.accountNumber)}</div>

                  <div class="twt-copy-row">
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => handleCopy(acc.bankCode, `${acc.id}-code`)}
                    >
                      <CopyIcon size={14} />
                      <span>{copiedKey === `${acc.id}-code` ? t.copied : t.copyCode}</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-primary"
                      onClick={() => handleCopy(acc.accountNumber, `${acc.id}-acc`)}
                    >
                      <CopyIcon size={14} />
                      <span>{copiedKey === `${acc.id}-acc` ? t.copied : t.copyAccount}</span>
                    </button>
                  </div>

                  {acc.qrPayload && (
                    <div class="twt-card-qr">
                      <button
                        type="button"
                        class="twt-qr-btn"
                        onClick={() => setZoomAccount(acc)}
                        title={t.zoomQr}
                      >
                        <QrPreview payload={acc.qrPayload} size={136} />
                        <span class="twt-qr-zoom-hint">{t.zoomQr}</span>
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <div class="twt-shared-actions">
              <button
                type="button"
                class="btn"
                disabled={exporting}
                onClick={() => handleExportPng(sharedBook, sharedBook.accounts)}
              >
                <DownloadIcon size={15} />
                <span>{exporting ? t.exportingPng : t.exportPng}</span>
              </button>
            </div>
          </>
        ) : null}

        {zoomAccount && zoomAccount.qrPayload && (
          <div
            class="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${zoomAccount.bankCode} ${zoomAccount.bankName}`}
            onClick={() => setZoomAccount(null)}
          >
            <div class="card modal-dialog twt-qr-modal" onClick={(e) => e.stopPropagation()}>
              <div class="twt-card-head" style={{ justifyContent: 'center' }}>
                <span class="twt-code-pill">{zoomAccount.bankCode}</span>
                <span class="twt-bank-name">{zoomAccount.bankName}</span>
              </div>
              <div class="twt-account-num" style={{ textAlign: 'center', margin: '6px 0 12px' }}>
                {formatAccountDisplay(zoomAccount.accountNumber)}
              </div>
              <div class="twt-qr-modal-box">
                <QrPreview payload={zoomAccount.qrPayload} size={240} />
              </div>
              <p class="twt-qr-modal-hint">{t.qrModalHint}</p>
              <div class="modal-footer" style={{ justifyContent: 'center' }}>
                <button ref={zoomCloseBtnRef} type="button" class="btn" onClick={() => setZoomAccount(null)}>
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- Manager Mode ---
  return (
    <div class="twt-container">
      <Toast message={toast} />

      <div class="twt-toolbar">
        <div>
          <h2 class="twt-title">{t.pageTitle}</h2>
          <p class="twt-subtitle">{t.pageSubtitle}</p>
        </div>
        <div class="twt-toolbar-actions">
          <button type="button" class="btn btn-sm" onClick={handleExportBackup}>
            <DownloadIcon size={14} />
            <span>{t.exportBackup}</span>
          </button>
          <button
            type="button"
            class="btn btn-sm"
            onClick={() => importInputRef.current?.click()}
          >
            <UploadIcon size={14} />
            <span>{t.importBackup}</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const input = e.currentTarget;
              handleImportBackup(input.files?.[0]);
              input.value = '';
            }}
          />
          <button type="button" class="btn btn-primary btn-sm" onClick={openAddForm}>
            {t.addAccount}
          </button>
        </div>
      </div>

      <div class="twt-notice" role="note">
        <div class="twt-notice-title">{t.noticeManageTitle}</div>
        <div class="twt-notice-body">{t.noticeManageBody}</div>
      </div>

      <hr class="twt-divider" />

      {/* Card Title & Note */}
      <div class="card twt-meta-card">
        <div class="twt-meta-grid">
          <div class="field">
            <label class="field-label">{t.cardTitleLabel}</label>
            <input
              type="text"
              class="input"
              value={book.title}
              placeholder={t.cardTitlePlaceholder}
              onInput={(e) => setBook((prev) => ({ ...prev, title: e.currentTarget.value }))}
            />
          </div>
          <div class="field">
            <label class="field-label">{t.cardNoteLabel}</label>
            <input
              type="text"
              class="input"
              value={book.note}
              placeholder={t.cardNotePlaceholder}
              onInput={(e) => setBook((prev) => ({ ...prev, note: e.currentTarget.value }))}
            />
          </div>
        </div>
      </div>

      {/* Add / Edit Form */}
      {formOpen && (
        <form class="card twt-form-card" onSubmit={handleSaveForm}>
          <h3 class="twt-form-title">{form.id ? t.editAccount : t.addAccount}</h3>

          <div class="field" style={{ marginBottom: '14px' }}>
            <label class="field-label">{t.qrSectionLabel}</label>
            <div class="twt-qr-upload-row">
              <div
                class={`dropzone twt-qr-drop ${draggingQr ? 'dragging' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={t.qrDropTitle}
                onClick={() => qrInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    qrInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingQr(true);
                }}
                onDragLeave={() => setDraggingQr(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingQr(false);
                  handleQrFile(e.dataTransfer?.files?.[0]);
                }}
              >
                <UploadIcon size={22} />
                <div class="dropzone-title" style={{ fontSize: '13px' }}>{t.qrDropTitle}</div>
                <div class="dropzone-hint">{t.qrDropHint}</div>
                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const input = e.currentTarget;
                    handleQrFile(input.files?.[0]);
                    input.value = '';
                  }}
                />
              </div>

              {previewQrPayload && (
                <div class="twt-qr-preview-box">
                  <QrPreview payload={previewQrPayload} size={108} />
                  {form.customQrPayload && (
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, customQrPayload: '' }));
                        setQrStatus({ kind: 'idle' });
                      }}
                    >
                      {t.qrClear}
                    </button>
                  )}
                </div>
              )}
            </div>

            {qrStatus.kind !== 'idle' && (
              <div class={`twt-qr-status twt-qr-status-${qrStatus.kind}`}>{qrStatus.text}</div>
            )}
          </div>

          <div class="twt-form-grid">
            <div class="field">
              <label class="field-label">{t.bankCodeLabel}</label>
              <select
                class="input"
                value={form.bankCode}
                onChange={(e) => handleBankSelect(e.currentTarget.value)}
                required
              >
                <option value="">{t.bankCodePlaceholder}</option>
                {form.bankCode && !findBankByCode(form.bankCode) && (
                  <option value={form.bankCode}>
                    {form.bankCode} {form.bankName || ''}
                  </option>
                )}
                {TAIWAN_BANKS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code} {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div class="field">
              <label class="field-label">{t.accountNumberLabel}</label>
              <input
                type="text"
                class="input"
                value={form.accountNumber}
                placeholder={t.accountNumberPlaceholder}
                onInput={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    accountNumber: e.currentTarget.value,
                    customQrPayload: '',
                  }))
                }
                required
              />
            </div>

            <div class="field">
              <label class="field-label">{t.tagLabel}</label>
              <input
                type="text"
                class="input"
                value={form.label}
                placeholder={t.tagPlaceholder}
                onInput={(e) => setForm((prev) => ({ ...prev, label: e.currentTarget.value }))}
              />
            </div>
          </div>

          <label class="twt-check-label" style={{ marginTop: '12px', fontSize: '13px' }}>
            <input
              type="checkbox"
              checked={form.includeQr}
              onChange={(e) => setForm((prev) => ({ ...prev, includeQr: e.currentTarget.checked }))}
            />
            <span>{t.autoQrToggle}</span>
          </label>

          <div class="twt-form-actions">
            <button type="button" class="btn" onClick={() => setFormOpen(false)}>
              {t.cancelEdit}
            </button>
            <button type="submit" class="btn btn-primary">
              {t.saveAccount}
            </button>
          </div>
        </form>
      )}

      {/* Account List */}
      {book.accounts.length === 0 ? (
        <div class="card twt-empty">
          <div class="twt-empty-title">{t.emptyTitle}</div>
          <p class="twt-empty-desc">{t.emptyDesc}</p>
        </div>
      ) : (
        <>
          <div class="twt-list-bar">
            <span class="twt-list-summary">
              {t.selectedCount(selectedAccounts.length, book.accounts.length)}
            </span>
            <button type="button" class="btn btn-sm" onClick={toggleSelectAll}>
              {book.accounts.every((a) => a.selected !== false) ? t.deselectAll : t.selectAll}
            </button>
          </div>

          <div class="twt-grid">
            {book.accounts.map((acc, idx) => {
              const checked = acc.selected !== false;
              return (
                <article
                  key={acc.id}
                  class={`card twt-card ${checked ? 'twt-card-selected' : 'twt-card-dim'}`}
                >
                  <div class="twt-card-top">
                    <label class="twt-check-label">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(acc.id)}
                      />
                      <span class="twt-code-pill">{acc.bankCode}</span>
                      <span class="twt-bank-name">{acc.bankName || '—'}</span>
                    </label>
                    {acc.label && <span class="twt-tag-pill">{acc.label}</span>}
                  </div>

                  <div class="twt-account-num">{formatAccountDisplay(acc.accountNumber)}</div>

                  <div class="twt-copy-row">
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => handleCopy(acc.bankCode, `${acc.id}-code`)}
                    >
                      <CopyIcon size={13} />
                      <span>{copiedKey === `${acc.id}-code` ? t.copied : t.copyCode}</span>
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm"
                      onClick={() => handleCopy(acc.accountNumber, `${acc.id}-acc`)}
                    >
                      <CopyIcon size={13} />
                      <span>{copiedKey === `${acc.id}-acc` ? t.copied : t.copyAccount}</span>
                    </button>
                  </div>

                  {acc.qrPayload && (
                    <div class="twt-card-qr">
                      <button
                        type="button"
                        class="twt-qr-btn"
                        onClick={() => setZoomAccount(acc)}
                        title={t.zoomQr}
                      >
                        <QrPreview payload={acc.qrPayload} size={116} />
                      </button>
                    </div>
                  )}

                  <div class="twt-card-footer">
                    <div class="twt-card-move">
                      <button
                        type="button"
                        class="btn btn-sm"
                        disabled={idx === 0}
                        title={t.moveUp}
                        onClick={() => moveAccount(idx, -1)}
                      >
                        <ArrowUpIcon size={13} />
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        disabled={idx === book.accounts.length - 1}
                        title={t.moveDown}
                        onClick={() => moveAccount(idx, 1)}
                      >
                        <ArrowDownIcon size={13} />
                      </button>
                    </div>
                    <div class="twt-card-edit">
                      <button type="button" class="btn btn-sm" onClick={() => openEditForm(acc)}>
                        {t.edit}
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm twt-btn-danger"
                        title={t.remove}
                        onClick={() => deleteAccount(acc.id)}
                      >
                        <TrashIcon size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Share & Export Bar */}
          <div class="card twt-share-bar">
            <div class="twt-share-actions">
              <button
                type="button"
                class="btn btn-primary"
                disabled={exporting || selectedAccounts.length === 0}
                onClick={() => handleExportPng(book, selectedAccounts)}
              >
                <DownloadIcon size={15} />
                <span>
                  {exporting
                    ? t.exportingPng
                    : `${t.exportPng} (${selectedAccounts.length})`}
                </span>
              </button>
              <button
                type="button"
                class="btn"
                disabled={selectedAccounts.length === 0}
                onClick={handleCopyShareUrl}
              >
                <CopyIcon size={15} />
                <span>
                  {t.copyShareUrl} ({selectedAccounts.length})
                </span>
              </button>
              <button
                type="button"
                class="btn"
                disabled={selectedAccounts.length === 0}
                onClick={handlePreviewShare}
              >
                <span>{t.previewShare}</span>
              </button>
            </div>
            <div class="twt-share-hint">{t.sharePrivacyHint}</div>
          </div>
        </>
      )}

      {zoomAccount && zoomAccount.qrPayload && (
        <div
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${zoomAccount.bankCode} ${zoomAccount.bankName}`}
          onClick={() => setZoomAccount(null)}
        >
          <div class="card modal-dialog twt-qr-modal" onClick={(e) => e.stopPropagation()}>
            <div class="twt-card-head" style={{ justifyContent: 'center' }}>
              <span class="twt-code-pill">{zoomAccount.bankCode}</span>
              <span class="twt-bank-name">{zoomAccount.bankName}</span>
            </div>
            <div class="twt-account-num" style={{ textAlign: 'center', margin: '6px 0 12px' }}>
              {formatAccountDisplay(zoomAccount.accountNumber)}
            </div>
            <div class="twt-qr-modal-box">
              <QrPreview payload={zoomAccount.qrPayload} size={240} />
            </div>
            <p class="twt-qr-modal-hint">{t.qrModalHint}</p>
            <div class="modal-footer" style={{ justifyContent: 'center' }}>
              <button ref={zoomCloseBtnRef} type="button" class="btn" onClick={() => setZoomAccount(null)}>
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
