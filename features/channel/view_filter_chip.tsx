import { PressableFeedback } from 'heroui-native';
import React, { memo } from 'react';
import { Text } from 'react-native';
import { SPRING_PRESS } from '@/shared/styles/animation'; // 统一按压弹簧配置
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

interface FilterChipProps {
    label: string;
    active: boolean;
    onPress: () => void;
    activeColor: string;
    inactiveColor: string;
    activeTextColor: string;
    inactiveTextColor: string;
}

export default memo(function FilterChip({ label, active, onPress, activeColor, inactiveColor, activeTextColor, inactiveTextColor }: FilterChipProps) {
    const scale = useSharedValue(1);
    const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    const handlePressIn = () => { scale.value = withSpring(0.92, SPRING_PRESS); };
    const handlePressOut = () => { scale.value = withSpring(1, SPRING_PRESS); };

    return (
        <PressableFeedback onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
            <Animated.View className="px-4 py-1.5 rounded-[18px]" style={[animStyle, { backgroundColor: active ? activeColor : inactiveColor }]}>
                <Text className="text-[13px] font-semibold" style={{ color: active ? activeTextColor : inactiveTextColor }}>{label}</Text>
            </Animated.View>
        </PressableFeedback>
    );
});
