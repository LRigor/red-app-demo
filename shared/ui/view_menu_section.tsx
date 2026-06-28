import React from 'react';
import { Text, View } from 'react-native';

interface Props {
    title?: string;
    className?: string;
    children: React.ReactNode;
}

/** 个人页菜单分组容器：统一 px-4 + 圆角卡片 + 可选标题 */
export default function ProfileMenuSection({ title, className = 'mt-4', children }: Props) {
    return (
        <View className={`px-4 ${className}`}>
            <View className="bg-card/80 rounded-xl overflow-hidden">
                {title && <Text className="text-sm leading-5 pt-3 pb-1 px-4 font-semibold text-primary">{title}</Text>}
                {children}
            </View>
        </View>
    );
}
