import React from 'react';

import GamePlatformSkin from '@/features/game/game_platform'; // 游戏平台详情页
import { useGamePlatform } from '@/features/game/use_game_platform'; // 游戏平台详情页逻辑

export default function GamePlatformScreen() {
    const state = useGamePlatform();
    return <GamePlatformSkin {...state} />;
}
