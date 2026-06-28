import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

import { useTheme } from '@/shared/hooks/use_theme';

interface ProfileFormFieldProps extends TextInputProps {
    label: string;
    helperText?: string;
    errorText?: string;
}

export default function ProfileFormField({ label, helperText, errorText, style, multiline, ...props }: ProfileFormFieldProps) {
    const { colors } = useTheme();
    const hasError = Boolean(errorText);

    return (
        <View className="gap-2.5">
            <Text className="text-[15px] leading-5 font-semibold text-foreground">{label}</Text>
            <TextInput
                {...props}
                multiline={multiline}
                placeholderTextColor={colors.textSecondary}
                textAlignVertical={multiline ? 'top' : 'center'}
                className={`bg-card rounded-xl text-base leading-[22px] px-4 py-3.5 text-foreground ${multiline ? 'min-h-[120px]' : ''}`}
                style={[{ outlineStyle: 'none' } as any, style]}
            />
            {hasError ? (
                <Text className="text-xs leading-4 px-1" style={{ color: '#E5484D' }}>{errorText}</Text>
            ) : helperText ? (
                <Text className="text-xs leading-4 px-1 text-muted">{helperText}</Text>
            ) : null}
        </View>
    );
}
