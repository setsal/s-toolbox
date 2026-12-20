import type { ComponentType } from 'preact';
import type { Messages } from './i18n';

export interface ToolboxPlugin {
  id: string;
  getName: (m: Messages) => string;
  getDescription: (m: Messages) => string;
  category: 'image' | 'text' | 'dev' | 'utility';
  icon: ComponentType<{ size?: number }>;
  component: ComponentType<{ messages: Messages }>;
}

const tools: ToolboxPlugin[] = [];

export function registerTool(tool: ToolboxPlugin): void {
  if (!tools.some((t) => t.id === tool.id)) {
    tools.push(tool);
  }
}

export function getTools(): readonly ToolboxPlugin[] {
  return tools;
}

export function getToolById(id: string): ToolboxPlugin | undefined {
  return tools.find((t) => t.id === id);
}
