/**
 * 让 Android 原生窗口背景色与 RN 主题色保持一致，
 * 避免页面切换瞬间露出系统默认黑底/白底。
 */
import { useEffect } from 'react';
import * as SystemUI from 'expo-system-ui';

export function useSystemUiSync(bgColor: string) {
    useEffect(() => {
        SystemUI.setBackgroundColorAsync(bgColor);
    }, [bgColor]);
}
