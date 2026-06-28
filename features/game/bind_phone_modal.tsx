import { AnalyticsEvents, logEvent } from '@/service/analytics';
import { bindGamePhone } from '@/service/api/api_game';
import { IS_WEB } from '@/shared/consts/platform'; // 平台判断
import { useLanguage } from '@/shared/hooks/use_language';
import { useAppleToast } from '@/shared/ui/apple/toast/apple_toast';
import { hapticLight } from '@/shared/utility/xhaptic'; // 按钮轻触震动
import { sanitizePhoneInput } from '@/shared/utility/xphone';
import { Button, Dialog, Input, Spinner } from 'heroui-native';
import React from 'react';
import { Platform, View } from 'react-native';
import { useImmer } from 'use-immer';

interface Props {
    visible: boolean;
    /** 游戏平台 ns（唯一标识） */
    ns: number;
    platformName: string;
    phonePrefix: string;
    onDismiss: () => void;
    onSuccess: () => void;
}

function blurActiveElementOnWeb() {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const el = document.activeElement as HTMLElement | null;
    el?.blur?.();
}

export default function BindPhoneModal({ visible, ns, platformName, phonePrefix, onDismiss, onSuccess }: Props) {
    const { t } = useLanguage();
    const toast = useAppleToast();
    const gt = t.gamePlatform;

    const [phoneInput, setPhoneInput] = useImmer('');
    const [submitting, setSubmitting] = useImmer(false);

    const prefix = phonePrefix;

    const handleBind = async () => {
        if (!phoneInput.trim()) return;
        hapticLight();
        setSubmitting(true);
        const fullPhone = prefix + phoneInput.trim();
        try {
            await bindGamePhone(ns, fullPhone);
            setPhoneInput('');
            onSuccess();
            toast.success(gt.bindSuccess);
            logEvent(AnalyticsEvents.GAME_BIND, { ns, platform_name: platformName });
        } catch (e: any) {
            // 6325：手机号被其他账号绑定；6327：手机号曾被其他账号用于邀请奖励
            const isPhoneUsed = e.code === 6325 || e.code === 6327;
            (isPhoneUsed ? toast.warning : toast.error)(e.message || gt.bindFailed);
        } finally {
            setSubmitting(false);
        }
    };

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            blurActiveElementOnWeb();
            setPhoneInput('');
            onDismiss();
        }
    };

    // Web 端：固定宽度但不超过视口（min(420px, calc(100vw - 32px))），HeroUI 的 Portal 自身已经 justify-center + p-5，会自动居中
    // 原生端：占用接近满宽（screen - 32px 由 Portal 的 p-5 + 自定义内边距共同实现），让长文案有足够空间显示
    const contentStyle = IS_WEB
        ? ({ width: 'min(420px, calc(100vw - 32px))' } as any)
        : { width: '100%', maxWidth: 420, alignSelf: 'center' as const };

    return (
        <Dialog isOpen={visible} onOpenChange={handleOpenChange} animation={IS_WEB ? 'disable-all' : undefined}>
            <Dialog.Portal>
                <Dialog.Overlay className="bg-black/40" />
                <Dialog.Content
                    className="px-5 py-6"
                    isSwipeable={false}
                    style={contentStyle}>
                    <Dialog.Title>{gt.bindTitle}</Dialog.Title>
                    <Dialog.Description className="mt-1">{gt.bindHint.replace('{platform}', platformName)}</Dialog.Description>

                    <View className="flex-row items-center gap-2 mt-4">
                        <Dialog.Description className="text-foreground font-semibold text-base">{prefix}</Dialog.Description>
                        <Input
                            value={phoneInput}
                            onChangeText={(v) => setPhoneInput(sanitizePhoneInput(v, prefix))}
                            keyboardType="phone-pad"
                            returnKeyType="done"
                            onSubmitEditing={handleBind}
                            placeholder={gt.phoneLabel}
                            className="flex-1 rounded-lg border border-border py-2.5 px-3 shadow-none"
                        />
                    </View>

                    <Dialog.Description className="text-xs leading-4 mt-2">{gt.phoneRegionHint.replace('{prefix}', prefix)}</Dialog.Description>

                    <View className="flex-row justify-end gap-2 mt-6">
                        <Button variant="ghost" onPress={() => { hapticLight(); handleOpenChange(false); }}>
                            <Button.Label>{gt.cancel}</Button.Label>
                        </Button>
                        <Button onPress={handleBind} isDisabled={submitting || !phoneInput.trim()}>
                            {submitting ? <Spinner size="sm" color="#fff" /> : <Button.Label style={{ color: '#fff' }}>{gt.confirm}</Button.Label>}
                        </Button>
                    </View>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog>
    );
}
