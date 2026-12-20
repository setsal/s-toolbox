import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Messages } from '../core/i18n';
import type { ToolboxPlugin } from '../core/registry';
import {
  CloseIcon,
  HomeIcon,
  MenuIcon,
  SettingsIcon,
  ShieldIcon,
  ToolboxIcon,
} from './Icons';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const activeTool = tools.find((t) => t.id === activeToolId);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const selectAndClose = (id: string) => {
    onSelectTool(id);
    setMenuOpen(false);
  };

  const renderNavItems = () => (
    <>
      <button
        type="button"
        class={`nav-item ${activeToolId === 'home' ? 'active' : ''}`}
        aria-current={activeToolId === 'home' ? 'page' : undefined}
        onClick={() => selectAndClose('home')}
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
            onClick={() => selectAndClose(tool.id)}
          >
            <Icon size={17} />
            <span>{tool.getName(messages)}</span>
          </button>
        );
      })}
    </>
  );

  return (
    <div class="app-shell">
      <aside class="sidebar">
        <button
          type="button"
          class="brand"
          style={{ border: 'none', background: 'transparent', textAlign: 'left' }}
          onClick={() => selectAndClose('home')}
        >
          <ToolboxIcon size={22} />
          <div>
            <div class="brand-title">S-Toolbox</div>
            <div class="brand-sub">{messages.brandSub}</div>
          </div>
        </button>

        <nav class="nav-list desktop-only" aria-label={messages.navAriaLabel}>
          {renderNavItems()}
        </nav>

        <div class="sidebar-footer desktop-only">
          <div class="privacy-badge" title={messages.privacyBadgeTitle}>
            <ShieldIcon size={14} />
            <span>{messages.privacyBadge}</span>
          </div>
          <button
            type="button"
            class="btn btn-sm settings-btn"
            onClick={onOpenSettings}
            title={messages.settingsLabel}
          >
            <SettingsIcon size={16} />
            <span>{messages.settingsLabel}</span>
          </button>
        </div>

        <button
          type="button"
          class="btn btn-sm mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={messages.navAriaLabel}
        >
          {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
        </button>
      </aside>

      {menuOpen && (
        <div
          class="mobile-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <div class="card mobile-drawer" role="dialog" aria-modal="true" aria-label={messages.navAriaLabel}>
            <nav class="nav-list" aria-label={messages.navAriaLabel}>
              {renderNavItems()}
            </nav>
            <div class="mobile-drawer-footer">
              <button
                type="button"
                class="nav-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSettings();
                }}
              >
                <SettingsIcon size={17} />
                <span>{messages.settingsLabel}</span>
              </button>
              <div class="privacy-badge" style={{ marginTop: '6px' }}>
                <ShieldIcon size={14} />
                <span>{messages.privacyBadge}</span>
              </div>
            </div>
          </div>
        </div>
      )}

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
