import { StyleSheet } from 'react-native';

import { REDPACKET_EMOJI_PICKER_WIDTH } from '@/shared/consts/red';
import { shadow } from '@/shared/utility/xstyle/shadow';

/** 表情选择器面板的复合样式（投影 + 动态宽度常量） */
export const emojiPickerStyles = {
    picker: {
        width: REDPACKET_EMOJI_PICKER_WIDTH,
        borderWidth: StyleSheet.hairlineWidth,
        ...shadow({ color: '#000', offsetY: 4, opacity: 0.12, radius: 10 }),
        elevation: 6,
    },
};
