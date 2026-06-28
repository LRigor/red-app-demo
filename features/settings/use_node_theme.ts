import { Uniwind } from 'uniwind';

import { STORAGE_KEY_NODE_THEME } from '@/shared/consts/storage_keys';
import { getSetting, setSetting } from '@/service/db/settings_repo';
import { getNodeTheme } from '@/shared/styles/node_themes';

function applyNodeTheme(themeId: string) {
    const theme = getNodeTheme(themeId);
    Uniwind.updateCSSVariables('light', theme.light as unknown as Record<string, string>);
    Uniwind.updateCSSVariables('dark', theme.dark as unknown as Record<string, string>);
}

export function setNodeThemeGlobal(themeId: string) {
    setSetting(STORAGE_KEY_NODE_THEME, themeId);
    applyNodeTheme(themeId);
}

export function rehydrateNodeTheme() {
    const saved = getSetting(STORAGE_KEY_NODE_THEME);
    if (!saved) return;
    applyNodeTheme(saved);
}
