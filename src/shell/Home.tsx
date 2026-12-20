import { useEffect, useState } from 'preact/hooks';
import type { Messages } from '../core/i18n';
import type { ToolboxPlugin } from '../core/registry';
import { ShieldIcon } from './Icons';

interface HomeProps {
  tools: readonly ToolboxPlugin[];
  messages: Messages;
  onSelectTool: (id: string) => void;
}

export function Home({ tools, messages, onSelectTool }: HomeProps) {
  const [demoTool, setDemoTool] = useState<ToolboxPlugin | null>(null);
  const [demoMissing, setDemoMissing] = useState(false);

  useEffect(() => {
    if (!demoTool) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDemoTool(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoTool]);

  return (
    <div class="home-page">
      {/* 1. Available Tools at the very top */}
      <section class="home-section">
        <h2 class="home-section-title">{messages.homeToolsHeading}</h2>
        <div class="home-grid">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <div key={tool.id} class="card home-tool-card">
                <div class="home-tool-head">
                  <div class="home-tool-icon">
                    <Icon size={20} />
                  </div>
                  <div class="home-tool-name">{tool.getName(messages)}</div>
                </div>
                <p class="home-tool-desc">{tool.getDescription(messages)}</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    onClick={() => onSelectTool(tool.id)}
                  >
                    {messages.homeOpenTool}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    onClick={() => {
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
        <div class="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div class="privacy-badge" style={{ width: 'fit-content' }}>
            <ShieldIcon size={14} />
            <span>{messages.privacyBadge}</span>
          </div>
          <h3 class="home-title" style={{ fontSize: '20px' }}>{messages.homeHeroTitle}</h3>
          <p class="home-subtitle">{messages.homeHeroSubtitle}</p>
        </div>

        <div class="home-features">
          <div class="card home-feature-card">
            <div class="home-feature-title">{messages.homeFeature1Title}</div>
            <p class="home-feature-desc">{messages.homeFeature1Desc}</p>
          </div>
          <div class="card home-feature-card">
            <div class="home-feature-title">{messages.homeFeature2Title}</div>
            <p class="home-feature-desc">{messages.homeFeature2Desc}</p>
          </div>
          <div class="card home-feature-card">
            <div class="home-feature-title">{messages.homeFeature3Title}</div>
            <p class="home-feature-desc">{messages.homeFeature3Desc}</p>
          </div>
        </div>
      </section>

      {/* 3. Tool Demo Dialog */}
      {demoTool && (
        <div
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={demoTool.getName(messages)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDemoTool(null);
          }}
        >
          <div class="card modal-dialog">
            <div class="modal-header">
              <div class="modal-title">
                {demoTool.getName(messages)} — {messages.homeDemoTitle}
              </div>
              <button
                type="button"
                class="btn btn-sm"
                onClick={() => setDemoTool(null)}
              >
                {messages.closeModal}
              </button>
            </div>
            <p class="home-tool-desc">{demoTool.getDescription(messages)}</p>
            {!demoMissing ? (
              <img
                src="/demo-watermark.gif"
                alt={messages.homeDemoTitle}
                class="home-demo-media"
                onError={() => setDemoMissing(true)}
              />
            ) : (
              <div class="home-demo-placeholder">
                <span>npm run demo:record</span>
              </div>
            )}
            <div class="home-demo-caption">{messages.homeDemoCaption}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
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
