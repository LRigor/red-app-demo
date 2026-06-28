import React from 'react'; // React 核心
import { Pressable, View, Text } from 'react-native'; // RN 基础组件

import { modalBtnDividerH, modalBtnDividerV, modalBtnRowBorder, modalBtnTextStyle } from '@/shared/ui/apple/styles'; // AppleModal 样式函数

import type { ModalButtonsProps } from '@/shared/ui/apple/types';

// ─── 按钮布局（<=2 横排，>2 竖排）─────────────────────

export default function ModalButtons({ buttons, onPress, dividerColor, defaultColor, destructiveColor }: ModalButtonsProps) {
    const isRow = buttons.length <= 2;

    if (isRow) {
        return (
            <View className="flex-row" style={modalBtnRowBorder(dividerColor)}>
                {buttons.map((btn, i) => (
                    <React.Fragment key={i}>
                        {i > 0 && <View style={modalBtnDividerV(dividerColor)} />}
                        <Pressable className="flex-1 py-3 items-center justify-center" onPress={() => onPress(btn)} android_ripple={{ color: 'rgba(128,128,128,0.15)' }}>
                            <Text className="text-[17px] text-center" style={modalBtnTextStyle(btn.style, defaultColor, destructiveColor)}>{btn.text}</Text>
                        </Pressable>
                    </React.Fragment>
                ))}
            </View>
        );
    }

    return (
        <View style={modalBtnRowBorder(dividerColor)}>
            {buttons.map((btn, i) => (
                <React.Fragment key={i}>
                    {i > 0 && <View style={modalBtnDividerH(dividerColor)} />}
                    <Pressable className="py-3 items-center justify-center" onPress={() => onPress(btn)} android_ripple={{ color: 'rgba(128,128,128,0.15)' }}>
                        <Text className="text-[17px] text-center" style={modalBtnTextStyle(btn.style, defaultColor, destructiveColor)}>{btn.text}</Text>
                    </Pressable>
                </React.Fragment>
            ))}
        </View>
    );
}
