import type { ComponentChildren } from 'preact';
import type { Messages } from '../core/i18n';
import type { ToolboxPlugin } from '../core/registry';
import { HomeIcon, SettingsIcon, ShieldIcon, ToolboxIcon } from './Icons';

interface LayoutProps {
  tools: readonly ToolboxPlugin[];
  activeToolId: string;
  onSelectTool: (id: string) => void;
  onOpenSettings: () => void;
  messages: Messages;
  children: ComponentChildren;
}

export function Layout({
  tools,
  activeToolId,
  onSelectTool,
  onOpenSettings,
  messages,
  children,
}: LayoutProps) {
  const activeTool = tools.find((t) => t.id === activeToolId);

  return (
    <div class="app-shell">
      <aside class="sidebar">
        <button
          type="button"
          class="brand"
          style={{ border: 'none', background: 'transparent', textAlign: 'left' }}
          onClick={() => onSelectTool('home')}
        >
          <ToolboxIcon size={22} />
          <div>
            <div class="brand-title">S-Toolbox</div>
            <div class="brand-sub">{messages.brandSub}</div>
          </div>
        </button>

        <nav class="nav-list" aria-label={messages.navAriaLabel}>
          <button
            type="button"
            class={`nav-item ${activeToolId === 'home' ? 'active' : ''}`}
            aria-current={activeToolId === 'home' ? 'page' : undefined}
            onClick={() => onSelectTool('home')}
          >
            <HomeIcon size={17} />
            <span>{messages.navHome}</span>
          </button>
          <div class="nav-section-label" style={{ marginTop: '10px' }}>
            {messages.navTools}
          </div>
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                class={`nav-item ${tool.id === activeToolId ? 'active' : ''}`}
                aria-current={tool.id === activeToolId ? 'page' : undefined}
                onClick={() => onSelectTool(tool.id)}
              >
                <Icon size={17} />
                <span>{tool.getName(messages)}</span>
              </button>
            );
          })}
        </nav>

        <div class="sidebar-footer">
          <div class="privacy-badge" title={messages.privacyBadgeTitle}>
            <ShieldIcon size={14} />
            <span>{messages.privacyBadge}</span>
          </div>
          <button
            type="button"
            class="btn btn-sm settings-btn"
            onClick={onOpenSettings}
            title={messages.settingsLabel}
            aria-label={messages.settingsLabel}
          >
            <SettingsIcon size={16} />
            <span class="settings-btn-label">{messages.settingsLabel}</span>
          </button>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div>
            <h1 class="topbar-title" style={{ margin: 0 }}>
              {activeToolId === 'home'
                ? messages.homeTitle
                : activeTool
                  ? activeTool.getName(messages)
                  : 'S-Toolbox'}
            </h1>
            {activeToolId === 'home' ? (
              <div class="topbar-desc">{messages.homeDesc}</div>
            ) : (
              activeTool && (
                <div class="topbar-desc">{activeTool.getDescription(messages)}</div>
              )
            )}
          </div>
        </header>
        <section class="workspace">{children}</section>
      </main>
    </div>
  );
}
