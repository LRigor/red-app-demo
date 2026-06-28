import React from 'react';
import { Text, View } from 'react-native';

import ChatListLayout from '@/features/channel/ctrl_chat_list'; // 类 Telegram 频道列表
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化

export default function HomeScreen() {
    const { t } = useLanguage();

    const titleSlot = (
        <Text className="text-[17px] font-extrabold text-foreground pb-1.5 px-2.5">{t.home.allChats}</Text>
    );

    return (
        <View className="flex-1">
            <ChatListLayout titleSlot={titleSlot} />
        </View>
    );
}
