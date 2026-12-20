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

const THEME_CYCLE: ThemePreference[] = ['system', 'light', 'dark'];

export function App() {
  const tools = getTools();
  const [activeToolId, setActiveToolId] = useState<string>('home');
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

  const messages = MESSAGES[locale];
  const activeTool =
    activeToolId === 'home' ? undefined : tools.find((t) => t.id === activeToolId);
  const ActiveComponent = activeTool?.component;

  return (
    <>
      <Layout
        tools={tools}
        activeToolId={activeToolId}
        onSelectTool={setActiveToolId}
        onOpenSettings={() => setSettingsOpen(true)}
        messages={messages}
      >
        {activeToolId === 'home' ? (
          <Home tools={tools} messages={messages} onSelectTool={setActiveToolId} />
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
