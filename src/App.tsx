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

// Register built-in tools
import './tools/watermark';
import './tools/compress';

const THEME_CYCLE: ThemePreference[] = ['system', 'light', 'dark'];

export function App() {
  const tools = getTools();
  const [activeToolId, setActiveToolId] = useState<string>('home');
  const [themePref, setThemePref] = useState<ThemePreference>(() => loadThemePreference());
  const [locale, setLocale] = useState<Locale>(() => loadLocale());

  useEffect(() => {
    applyThemePreference(themePref);
    saveThemePreference(themePref);
  }, [themePref]);

  useEffect(() => {
    applyLocale(locale);
    saveLocale(locale);
  }, [locale]);

  const cycleTheme = () => {
    setThemePref((prev) => {
      const idx = THEME_CYCLE.indexOf(prev);
      return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    });
  };

  const toggleLocale = () => {
    setLocale((prev) => (prev === 'zh-Hant' ? 'en' : 'zh-Hant'));
  };

  const messages = MESSAGES[locale];
  const activeTool =
    activeToolId === 'home' ? undefined : tools.find((t) => t.id === activeToolId);
  const ActiveComponent = activeTool?.component;

  return (
    <Layout
      tools={tools}
      activeToolId={activeToolId}
      onSelectTool={setActiveToolId}
      themePref={themePref}
      onCycleTheme={cycleTheme}
      locale={locale}
      onToggleLocale={toggleLocale}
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
  );
}
