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

function getToolIdFromHash(tools: readonly { id: string }[]): string {
  const hash = window.location.hash;
  if (!hash || hash === '#') return 'home';
  const path = hash.replace(/^#\/?/, '').split('?')[0];
  if (path && tools.some((t) => t.id === path)) {
    return path;
  }
  return 'home';
}

export function App() {
  const tools = getTools();
  const [activeToolId, setActiveToolId] = useState<string>(() => getToolIdFromHash(tools));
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
    const onHashChange = () => {
      setActiveToolId(getToolIdFromHash(tools));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [tools]);

  const handleSelectTool = (id: string) => {
    setActiveToolId(id);
    if (id === 'home') {
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } else {
      const currentPath = window.location.hash.replace(/^#\/?/, '').split('?')[0];
      if (currentPath !== id) {
        window.location.hash = `#/${id}`;
      }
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
