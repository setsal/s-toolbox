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
  loadThemePreference,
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
  const [themePref, setThemePref] = useState<ThemePreference>(() => loadThemePreference());
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    applyThemePreference(themePref);
    saveThemePreference(themePref);
  }, [themePref]);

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

  const messages = MESSAGES[locale];
  const activeTool =
    activeToolId === 'home' ? undefined : tools.find((t) => t.id === activeToolId);
  const ActiveComponent = activeTool?.component;

  return (
    <>
      <Layout
        tools={tools}
        activeToolId={activeToolId}
        onSelectTool={handleSelectTool}
        onOpenSettings={() => setSettingsOpen(true)}
        messages={messages}
      >
        {activeToolId === 'home' ? (
          <Home tools={tools} messages={messages} onSelectTool={handleSelectTool} />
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
