import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Messages } from '../core/i18n';
import type { ToolboxPlugin } from '../core/registry';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  HomeIcon,
  MenuIcon,
  SettingsIcon,
  ShieldIcon,
  StarIcon,
  ToolboxIcon,
} from './Icons';

interface LayoutProps {
  tools: readonly ToolboxPlugin[];
  favoriteIds: readonly string[];
  activeToolId: string;
  onSelectTool: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onMoveFavorite: (id: string, direction: 'up' | 'down') => void;
  onOpenSettings: () => void;
  messages: Messages;
  children: ComponentChildren;
}

export function Layout({
  tools,
  favoriteIds,
  activeToolId,
  onSelectTool,
  onToggleFavorite,
  onMoveFavorite,
  onOpenSettings,
  messages,
  children,
}: LayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasMenuOpenRef = useRef(false);
  const activeTool = tools.find((t) => t.id === activeToolId);
  const ActiveToolIcon = activeTool?.icon;
  const favoriteTools = favoriteIds
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is ToolboxPlugin => Boolean(t));

  useEffect(() => {
    if (menuOpen) {
      wasMenuOpenRef.current = true;
      const firstFocusable = drawerRef.current?.querySelector<HTMLElement>('button');
      firstFocusable?.focus();
    } else if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuBtnRef.current?.focus();
    }
  }, [menuOpen]);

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

      {favoriteTools.length > 0 && (
        <>
          <div class="nav-section-label" style={{ marginTop: '10px' }}>
            {messages.navFavorites}
          </div>
          {favoriteTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div key={`fav-${tool.id}`} class="nav-row">
                <button
                  type="button"
                  class="nav-item"
                  onClick={() => selectAndClose(tool.id)}
                >
                  <Icon size={17} />
                  <span class="nav-item-label">{tool.getName(messages)}</span>
                </button>
                <div class="nav-row-actions">
                  {favoriteTools.length > 1 && (
                    <>
                      <button
                        type="button"
                        class="nav-action-btn nav-reorder-btn"
                        disabled={index === 0}
                        onClick={() => onMoveFavorite(tool.id, 'up')}
                        title={messages.favMoveUp}
                        aria-label={`${messages.favMoveUp} ${tool.getName(messages)}`}
                      >
                        <ArrowUpIcon size={13} />
                      </button>
                      <button
                        type="button"
                        class="nav-action-btn nav-reorder-btn"
                        disabled={index === favoriteTools.length - 1}
                        onClick={() => onMoveFavorite(tool.id, 'down')}
                        title={messages.favMoveDown}
                        aria-label={`${messages.favMoveDown} ${tool.getName(messages)}`}
                      >
                        <ArrowDownIcon size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </>
      )}

      <div class="nav-section-label" style={{ marginTop: '10px' }}>
        {messages.navTools}
      </div>
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = tool.id === activeToolId;
        const isPinned = favoriteIds.includes(tool.id);
        return (
          <div key={tool.id} class={`nav-row ${isActive ? 'active' : ''}`}>
            <button
              type="button"
              class={`nav-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => selectAndClose(tool.id)}
            >
              <Icon size={17} />
              <span class="nav-item-label">{tool.getName(messages)}</span>
            </button>
            <div class="nav-row-actions">
              <button
                type="button"
                class={`nav-action-btn ${isPinned ? 'active' : 'nav-star-idle'}`}
                onClick={() => onToggleFavorite(tool.id)}
                title={isPinned ? messages.favUnpin : messages.favPin}
                aria-label={`${isPinned ? messages.favUnpin : messages.favPin} ${tool.getName(messages)}`}
                aria-pressed={isPinned}
              >
                <StarIcon size={14} filled={isPinned} />
              </button>
            </div>
          </div>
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
          ref={menuBtnRef}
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
          <div ref={drawerRef} class="card mobile-drawer" role="dialog" aria-modal="true" aria-label={messages.navAriaLabel}>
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
          <div class="topbar-leading">
            <div class="topbar-icon" aria-hidden="true">
              {activeToolId === 'home' ? (
                <HomeIcon size={18} />
              ) : ActiveToolIcon ? (
                <ActiveToolIcon size={18} />
              ) : (
                <ToolboxIcon size={18} />
              )}
            </div>
            <div class="topbar-text">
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
          </div>
        </header>
        <section class="workspace">{children}</section>
      </main>
    </div>
  );
}
