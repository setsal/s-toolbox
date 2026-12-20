import { useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../core/i18n';
import type { ToolboxPlugin } from '../core/registry';
import { ShieldIcon, StarIcon, ZapIcon } from './Icons';

interface HomeProps {
  tools: readonly ToolboxPlugin[];
  favoriteIds: readonly string[];
  messages: Messages;
  onSelectTool: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function Home({
  tools,
  favoriteIds,
  messages,
  onSelectTool,
  onToggleFavorite,
}: HomeProps) {
  const [category, setCategory] = useState<'all' | 'image' | 'utility'>('all');
  const [demoTool, setDemoTool] = useState<ToolboxPlugin | null>(null);
  const [demoMissing, setDemoMissing] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!demoTool) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDemoTool(null);
        lastTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoTool]);

  const closeModal = () => {
    setDemoTool(null);
    lastTriggerRef.current?.focus();
  };

  const filteredTools =
    category === 'all' ? tools : tools.filter((t) => t.category === category);

  return (
    <div class="home-page">
      {/* 1. Available Tools at the very top */}
      <section class="home-section">
        <div class="home-section-header">
          <h2 class="home-section-title">{messages.homeToolsHeading}</h2>
          <div class="home-filter-pills" role="group" aria-label={messages.homeToolsHeading}>
            {(
              [
                ['all', messages.catAll],
                ['image', messages.catImage],
                ['utility', messages.catUtility],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                class={`filter-pill ${category === key ? 'active' : ''}`}
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div class="home-grid">
          {filteredTools.map((tool) => {
            const Icon = tool.icon;
            const isPinned = favoriteIds.includes(tool.id);
            return (
              <div
                key={tool.id}
                class="card home-tool-card home-tool-card-clickable"
                onClick={() => onSelectTool(tool.id)}
              >
                <div class="home-tool-head">
                  <div class="home-tool-icon">
                    <Icon size={20} />
                  </div>
                  <div class="home-tool-name">{tool.getName(messages)}</div>
                  <button
                    type="button"
                    class={`btn btn-sm fav-head-pin-btn ${isPinned ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(tool.id);
                    }}
                    title={isPinned ? messages.favUnpin : messages.favPin}
                    aria-label={isPinned ? messages.favUnpin : messages.favPin}
                    aria-pressed={isPinned}
                  >
                    <StarIcon size={15} filled={isPinned} />
                  </button>
                </div>
                <p class="home-tool-desc">{tool.getDescription(messages)}</p>
                <div class="home-tool-actions">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTool(tool.id);
                    }}
                  >
                    {messages.homeOpenTool}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      lastTriggerRef.current = e.currentTarget;
                      setDemoMissing(false);
                      setDemoTool(tool);
                    }}
                  >
                    {messages.homeDemoBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. About S-Toolbox & Core Principles below */}
      <section class="home-section">
        <h2 class="home-section-title">{messages.homeAboutHeading}</h2>
        <div class="card home-about-card">
          <div class="privacy-badge" style={{ width: 'fit-content' }}>
            <ShieldIcon size={14} />
            <span>{messages.privacyBadge}</span>
          </div>
          <h3 class="home-about-title">{messages.homeHeroTitle}</h3>
          <p class="home-subtitle">{messages.homeHeroSubtitle}</p>
        </div>

        <div class="home-features">
          <div class="card home-feature-card">
            <div class="home-feature-head">
              <ShieldIcon size={16} />
              <div class="home-feature-title">{messages.homeFeature1Title}</div>
            </div>
            <p class="home-feature-desc">{messages.homeFeature1Desc}</p>
          </div>
          <div class="card home-feature-card">
            <div class="home-feature-head">
              <ZapIcon size={16} />
              <div class="home-feature-title">{messages.homeFeature2Title}</div>
            </div>
            <p class="home-feature-desc">{messages.homeFeature2Desc}</p>
          </div>
        </div>
      </section>

      {/* 3. Tool Demo Dialog */}
      {demoTool && (
        <div
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div class="card modal-dialog">
            <div class="modal-header">
              <div id="demo-modal-title" class="modal-title">
                {demoTool.getName(messages)} — {messages.homeDemoTitle}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                class="btn btn-sm"
                onClick={closeModal}
              >
                {messages.closeModal}
              </button>
            </div>
            <p class="home-tool-desc">{demoTool.getDescription(messages)}</p>
            {!demoMissing ? (
              <img
                src={`/demo-${demoTool.id}.webp`}
                alt={messages.homeDemoTitle}
                class="home-demo-media"
                onError={() => setDemoMissing(true)}
              />
            ) : (
              <div class="home-demo-placeholder">
                <span>npm run demo:record</span>
              </div>
            )}
            <div class="home-demo-caption">
              {demoTool.id === 'compress'
                ? messages.cmpDemoCaption
                : demoTool.id === 'pdf-merge'
                  ? messages.pdfMergeDemoCaption
                  : demoTool.id === 'tw-transfer'
                    ? messages.twTransferDemoCaption
                    : messages.homeDemoCaption}
            </div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-primary btn-sm"
                onClick={() => {
                  const id = demoTool.id;
                  setDemoTool(null);
                  onSelectTool(id);
                }}
              >
                {messages.homeOpenTool}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
