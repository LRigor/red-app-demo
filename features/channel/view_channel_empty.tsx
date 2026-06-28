import { Skeleton } from 'heroui-native';
import React, { memo } from 'react';
import { Text, View } from 'react-native';

interface Props {
    loading: boolean;
    emptyText: string;
}

/**
 * 纯组件：频道消息为空时的展示
 * loading=true → 骨架屏；loading=false → 空状态文案
 */
export default memo(function ChannelEmptyState({ loading, emptyText }: Props) {
    if (loading) {
        return (
            <View className="flex-1 px-4 pt-4 gap-3">
                {[0, 1, 2, 3, 4].map((i) => (
                    <View key={i} className={`flex-row ${i % 2 === 0 ? '' : 'flex-row-reverse'}`}>
                        <Skeleton isLoading className="w-9 h-9 rounded-full shrink-0" />
                        <View className={`${i % 2 === 0 ? 'ml-2' : 'mr-2'} max-w-[75%]`}>
                            <Skeleton isLoading className="w-16 h-3 rounded-md mb-1" />
                            <Skeleton isLoading className={`${i % 3 === 0 ? 'w-48' : i % 3 === 1 ? 'w-32' : 'w-56'} h-10 rounded-xl`} />
                        </View>
                    </View>
                ))}
            </View>
        );
    }

    return (
        <View className="flex-1 items-center justify-center">
            <Text className="text-sm leading-5 text-muted">{emptyText}</Text>
        </View>
    );
});
