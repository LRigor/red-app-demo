import Entypo from '@expo/vector-icons/Entypo';
import { PressableFeedback } from 'heroui-native';
import React, { memo } from 'react';
import { Platform } from 'react-native';

import { shadow } from '@/shared/utility/xstyle/shadow';

interface Props {
    onPress: () => void;
    bottom: number;
    iconColor: string;
}

const BUTTON_SHADOW = Platform.select({
    ios: shadow({ color: '#000', offsetY: 2, opacity: 0.2, radius: 4 }),
    android: { elevation: 2, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.08)' },
    default: {},
});

/** 回到最新消息的浮动按钮 */
export default memo(function ScrollToBottomButton({ onPress, bottom, iconColor }: Props) {
    return (
        <PressableFeedback
            onPress={onPress}
            className="absolute right-4 w-10 h-10 rounded-full items-center justify-center bg-card overflow-visible"
            style={[{ bottom }, BUTTON_SHADOW]}
        >
            <Entypo name="chevron-thin-down" size={20} color={iconColor} />
        </PressableFeedback>
    );
});
