import { useEffect, useState } from 'preact/hooks';
import {
  applyLocale,
  loadLocale,
  MESSAGES,
  saveLocale,
  type Locale,
} from './core/i18n';
import { getTools } from './core/registry';
import {
  applyThemePreference,
  loadFavorites,
  loadThemePreference,
  saveFavorites,
  saveThemePreference,
  type ThemePreference,
} from './core/storage';
import { Home } from './shell/Home';
import { Layout } from './shell/Layout';
import { SettingsModal } from './shell/SettingsModal';

// Register built-in tools
import './tools/watermark';
import './tools/compress';
import './tools/pdf-merge';
import './tools/tw-transfer';

const THEME_CYCLE: ThemePreference[] = ['system', 'light', 'dark'];

function getToolIdFromPath(tools: readonly { id: string }[]): string {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (path && tools.some((t) => t.id === path)) {
    return path;
  }
  return 'home';
}

export function App() {
  const tools = getTools();
  const [activeToolId, setActiveToolId] = useState<string>(() => getToolIdFromPath(tools));
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadFavorites(tools.map((t) => t.id))
  );
  const [themePref, setThemePref] = useState<ThemePreference>(() => loadThemePreference());
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    applyThemePreference(themePref);
    saveThemePreference(themePref);
  }, [themePref]);

  useEffect(() => {
    saveFavorites(favoriteIds);
  }, [favoriteIds]);

  useEffect(() => {
    applyLocale(locale);
    saveLocale(locale);
  }, [locale]);

  useEffect(() => {
    const onPopState = () => {
      setActiveToolId(getToolIdFromPath(tools));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [tools]);

  const handleSelectTool = (id: string) => {
    setActiveToolId(id);
    const targetPath = id === 'home' ? '/' : `/${id}`;
    if (window.location.pathname !== targetPath) {
      history.pushState(null, '', targetPath + window.location.search);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMoveFavorite = (id: string, direction: 'up' | 'down') => {
    setFavoriteIds((prev) => {
      const idx = prev.indexOf(id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  };

  const messages = MESSAGES[locale];
  const activeTool =
    activeToolId === 'home' ? undefined : tools.find((t) => t.id === activeToolId);
  const ActiveComponent = activeTool?.component;

  useEffect(() => {
    const defaultTitle =
      locale === 'en'
        ? 'S-Toolbox — Minimal Privacy-First Toolbox'
        : 'S-Toolbox — 極簡安全工具箱';
    document.title = activeTool ? `${activeTool.getName(messages)} — S-Toolbox` : defaultTitle;
  }, [activeTool, locale, messages]);

  return (
    <>
      <Layout
        tools={tools}
        favoriteIds={favoriteIds}
        activeToolId={activeToolId}
        onSelectTool={handleSelectTool}
        onToggleFavorite={handleToggleFavorite}
        onMoveFavorite={handleMoveFavorite}
        onOpenSettings={() => setSettingsOpen(true)}
        messages={messages}
      >
        {activeToolId === 'home' ? (
          <Home
            tools={tools}
            favoriteIds={favoriteIds}
            messages={messages}
            onSelectTool={handleSelectTool}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : ActiveComponent ? (
          <ActiveComponent messages={messages} />
        ) : (
          <div>{messages.noTools}</div>
        )}
      </Layout>

      {settingsOpen && (
        <SettingsModal
          locale={locale}
          onChangeLocale={setLocale}
          themePref={themePref}
          onChangeTheme={setThemePref}
          messages={messages}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
