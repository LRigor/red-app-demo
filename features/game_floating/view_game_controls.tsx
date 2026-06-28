import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    Easing, FadeIn, runOnJS, useAnimatedStyle, useSharedValue,
    withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IS_WEB } from '@/shared/consts/platform';
import { STORAGE_KEY_GAME_CAT_HINT_PREFIX } from '@/shared/consts/storage_keys';
import { useLanguage } from '@/shared/hooks/use_language';
import { getSetting, setSetting } from '@/service/db/settings_repo';
import { hapticLight } from '@/shared/utility/xhaptic';
import type { GamePlatform } from '@/shared/types/game';
import {
    getCatLayoutCacheKey,
    getDefaultCatPosition,
    getGameViewSize,
    isGameLandscape,
    shouldRotateCat,
} from './game_orientation';
import { useGameViewportSize } from './use_game_viewport';

let ScreenOrientation: any = null;
try { ScreenOrientation = require('expo-screen-orientation'); } catch {}

const CAT_SIZE = 46;
const BTN_SIZE = 28;
const MENU_H = BTN_SIZE + 4;
const MENU_GAP = 12;
const SPRING = { damping: 15, stiffness: 150 };
const HINT_DURATION_MS = 3000;
const EDGE = 4;

const CAT_FACES = ['😺', '😸', '🐱', '😻', '😽', '😼', '😹', '😺'];

/** 按「平台 ns + 视口横竖」分存拖位，机身旋转时切换键不串坐标 */
const posCache = new Map<string, { x: number; y: number }>();

interface Props {
    platform: GamePlatform;
    /** 未进入 API 全屏时，在小猫气泡展示「点击进入全屏」 */
    fullscreenHint?: boolean;
    onRequestFullscreen?: () => void;
    onMinimize: () => void;
    onClose: () => void;
}

export default memo(function ViewGameControls({
    platform,
    fullscreenHint = false,
    onRequestFullscreen,
    onMinimize,
    onClose,
}: Props) {
    const { t } = useLanguage();
    const insets = useSafeAreaInsets();
    const landscape = isGameLandscape(platform);
    const viewport = useGameViewportSize();
    const rotateCat = shouldRotateCat(platform, viewport.width, viewport.height);
    const [expanded, setExpanded] = useState(false);
    const [menuAbove, setMenuAbove] = useState(false);
    const [faceIdx, setFaceIdx] = useState(0);
    const [showHint, setShowHint] = useState(false);
    /** 气泡相对猫的方向：'right' 默认；猫在屏幕下半（旋转视口里 = 远端）时翻 'left'，避免气泡出窗口 */
    const [bubbleSide, setBubbleSide] = useState<'right' | 'left'>('right');
    const faceTimer = useRef<ReturnType<typeof setInterval> | null>(null);
    const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { viewW, viewH } = useMemo(
        () => getGameViewSize(viewport.width, viewport.height, platform),
        [viewport.width, viewport.height, platform],
    );

    const safeInsets = useMemo(
        () => ({ top: insets.top, left: insets.left, right: insets.right, bottom: insets.bottom }),
        [insets.top, insets.left, insets.right, insets.bottom],
    );

    // Native 横版平台才锁横屏；竖版跟随系统
    useEffect(() => {
        if (IS_WEB || !ScreenOrientation || !landscape) return;
        const SO = ScreenOrientation;
        SO.lockAsync(SO.OrientationLock.LANDSCAPE).catch(() => {});
        return () => { SO.lockAsync(SO.OrientationLock.PORTRAIT_UP).catch(() => {}); };
    }, [landscape]);

    useEffect(() => {
        faceTimer.current = setInterval(() => setFaceIdx((i) => (i + 1) % CAT_FACES.length), 2000);
        return () => { if (faceTimer.current) clearInterval(faceTimer.current); };
    }, []);

    // 首次进入该平台：展示提示气泡 3s
    useEffect(() => {
        const key = `${STORAGE_KEY_GAME_CAT_HINT_PREFIX}${platform.ns}`;
        if (getSetting(key) === '1') return;
        setShowHint(true);
        setSetting(key, '1');
        hintTimer.current = setTimeout(() => setShowHint(false), HINT_DURATION_MS);
        return () => {
            if (hintTimer.current) clearTimeout(hintTimer.current);
        };
    }, [platform.ns]);

    const layoutCacheKey = getCatLayoutCacheKey(platform.ns, viewport.width, viewport.height);
    const resolveDefaultPos = useCallback(
        () => getDefaultCatPosition(
            viewW,
            viewH,
            EDGE,
            safeInsets,
            platform,
            viewport.width,
            viewport.height,
        ),
        [viewW, viewH, safeInsets, platform, viewport.width, viewport.height],
    );
    const cached = posCache.get(layoutCacheKey);
    const initialPos = cached ?? resolveDefaultPos();
    const translateX = useSharedValue(initialPos.x);
    const translateY = useSharedValue(initialPos.y);
    const ctxX = useSharedValue(0);
    const ctxY = useSharedValue(0);
    const panMoved = useSharedValue(false);
    const layoutKeyRef = useRef(layoutCacheKey);

    // 气泡即将出现时，根据猫当前位置决定它出在 cat-local 的左还是右，避免出窗口：
    // - 旋转视口（rotateCat=true）：cat-local 的 left/right 在屏幕上对应 above/below；
    //   猫在屏幕下半 → 气泡放 cat-local 'left'（屏幕上=above），否则 'right'（屏幕上=below）
    // - 非旋转：cat-local 的 left/right 直接是屏幕的 left/right；
    //   猫在屏幕右半 → 气泡放 'left'，否则 'right'
    // 注意：必须放在 translateX/Y useSharedValue 之后，否则 deps 数组里访问会触发 TDZ
    useEffect(() => {
        if (!showHint && !fullscreenHint) return;
        const farFromAxis = rotateCat
            ? translateY.value > viewH / 2
            : translateX.value > viewW / 2;
        setBubbleSide(farFromAxis ? 'left' : 'right');
    }, [showHint, fullscreenHint, rotateCat, viewH, viewW, translateX, translateY]);

    const clampCatPosition = useCallback(() => {
        const maxX = viewW - CAT_SIZE - EDGE;
        const maxY = viewH - CAT_SIZE - EDGE;
        if (translateX.value < EDGE) translateX.value = EDGE;
        if (translateY.value < EDGE) translateY.value = EDGE;
        if (translateX.value > maxX) translateX.value = maxX;
        if (translateY.value > maxY) translateY.value = maxY;
    }, [viewW, viewH, translateX, translateY]);

    // 机身旋转 / 视口横竖切换：换缓存或默认位，避免竖屏坐标残留在横屏中间；
    // 同时重弹气泡提示 3s，帮用户定位新方位的猫
    useEffect(() => {
        const key = getCatLayoutCacheKey(platform.ns, viewport.width, viewport.height);
        if (layoutKeyRef.current !== key) {
            layoutKeyRef.current = key;
            const pos = posCache.get(key) ?? resolveDefaultPos();
            translateX.value = pos.x;
            translateY.value = pos.y;
            if (hintTimer.current) clearTimeout(hintTimer.current);
            setShowHint(true);
            hintTimer.current = setTimeout(() => setShowHint(false), HINT_DURATION_MS);
        }
        clampCatPosition();
    }, [
        platform.ns,
        viewport.width,
        viewport.height,
        resolveDefaultPos,
        clampCatPosition,
        translateX,
        translateY,
    ]);

    useEffect(() => {
        return () => {
            posCache.set(layoutKeyRef.current, { x: translateX.value, y: translateY.value });
        };
    }, [platform.ns, translateX, translateY]);

    const bounceY = useSharedValue(0);
    useEffect(() => {
        bounceY.value = withRepeat(
            withSequence(
                withTiming(-8, { duration: 300, easing: Easing.out(Easing.cubic) }),
                withTiming(2, { duration: 200, easing: Easing.in(Easing.cubic) }),
                withTiming(-4, { duration: 200, easing: Easing.out(Easing.cubic) }),
                withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }),
                withTiming(0, { duration: 800 }),
            ), -1,
        );
    }, [bounceY]);

    const wobble = useSharedValue(0);
    useEffect(() => {
        wobble.value = withRepeat(
            withSequence(
                withTiming(8, { duration: 300, easing: Easing.inOut(Easing.ease) }),
                withTiming(-6, { duration: 400, easing: Easing.inOut(Easing.ease) }),
                withTiming(0, { duration: 250 }),
                withTiming(0, { duration: 700 }),
            ), -1,
        );
    }, [wobble]);

    const scale = useSharedValue(1);
    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.06, { duration: 600, easing: Easing.inOut(Easing.ease) }),
                withTiming(0.96, { duration: 500, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 400 }),
                withTiming(1, { duration: 1000 }),
            ), -1,
        );
    }, [scale]);

    const handleCatPress = useCallback(() => {
        hapticLight();
        if (fullscreenHint && onRequestFullscreen) {
            setShowHint(false);
            onRequestFullscreen();
            return;
        }
        setShowHint(false);
        setMenuAbove(translateY.value > viewH / 2);
        setExpanded((v) => !v);
    }, [fullscreenHint, onRequestFullscreen, translateY, viewH]);

    const handleMinimize = useCallback(() => {
        setExpanded(false);
        onMinimize();
    }, [onMinimize]);

    const handleClose = useCallback(() => {
        setExpanded(false);
        onClose();
    }, [onClose]);

    // 单 Pan + minDistance(0)：按下即激活，在 onEnd 里看 panMoved 区分 tap vs drag。
    // 不用 Gesture.Tap()（RNGH web 上识别不稳）也不用 Pressable+外层 Pan（同一事件流，
    // Pan 候选会偶发吞 click）。
    // Pan 直接走手机物理坐标系 —— 猫层即便视觉上 rotate(90deg)，拖动仍跟随手指，不做旋转映射。
    const panGesture = Gesture.Pan()
        .minDistance(0)
        .onStart(() => {
            'worklet';
            ctxX.value = translateX.value;
            ctxY.value = translateY.value;
            panMoved.value = false;
        })
        .onUpdate((e) => {
            'worklet';
            if (!panMoved.value && (Math.abs(e.translationX) > 5 || Math.abs(e.translationY) > 5)) {
                panMoved.value = true;
            }
            if (!panMoved.value) return;
            const rawX = ctxX.value + e.translationX;
            const rawY = ctxY.value + e.translationY;
            translateX.value = Math.max(EDGE, Math.min(rawX, viewW - CAT_SIZE - EDGE));
            translateY.value = Math.max(EDGE, Math.min(rawY, viewH - CAT_SIZE - EDGE));
        })
        .onEnd(() => {
            'worklet';
            if (!panMoved.value) {
                runOnJS(handleCatPress)();
                return;
            }
            const snapLeft = translateX.value < viewW / 2;
            const snapTop = translateY.value < viewH / 2;
            translateX.value = withSpring(snapLeft ? EDGE : viewW - CAT_SIZE - EDGE, SPRING);
            translateY.value = withSpring(snapTop ? EDGE : viewH - CAT_SIZE - EDGE, SPRING);
        });

    const posStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    }));

    const catAnimStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: bounceY.value },
            { rotate: `${wobble.value}deg` },
            { scale: scale.value },
        ],
    }));

    const menuTop = menuAbove ? -(MENU_H + MENU_GAP) : CAT_SIZE + MENU_GAP;
    const rotateStyle = rotateCat ? S.rotateCat90 : undefined;
    const showBubble = showHint || fullscreenHint;
    const hintText = fullscreenHint ? t.gameHub.tapToFullscreen : t.gameHub.catHint;
    // 气泡基础样式不含 left / right；下面按 bubbleSide 动态加，避免出窗口
    const bubbleAnchor = bubbleSide === 'right'
        ? { left: CAT_SIZE + 6 }
        : { right: CAT_SIZE + 6 };

    return (
        <View style={S.root} pointerEvents="box-none">
            <StatusBar hidden />
            <GestureDetector gesture={panGesture}>
                <Animated.View style={[S.catOuter, posStyle]}>
                    <View style={rotateStyle}>
                        <Animated.View style={[S.catBall, catAnimStyle]}>
                            <Text style={S.catEmoji}>{CAT_FACES[faceIdx]}</Text>
                        </Animated.View>
                        {showBubble && (
                            <View
                                style={[S.hintBubble, bubbleAnchor, S.noTouch]}
                                pointerEvents="none"
                            >
                                <Text style={S.hintText}>{hintText}</Text>
                            </View>
                        )}
                    </View>

                    {expanded && (
                        <Animated.View
                            entering={FadeIn.duration(200)}
                            style={[S.menuWrap, rotateStyle, { top: menuTop }]}
                        >
                            <Pressable onPress={handleMinimize} style={S.menuBtn}>
                                <MaterialCommunityIcons name="window-minimize" size={13} color="#FFF5E6" />
                            </Pressable>
                            <View style={S.menuSep} />
                            <Pressable onPress={handleClose} style={S.menuBtn}>
                                <MaterialCommunityIcons name="close" size={13} color="#FF8A65" />
                            </Pressable>
                        </Animated.View>
                    )}
                </Animated.View>
            </GestureDetector>
        </View>
    );
});

const S = StyleSheet.create({
    root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 },
    catOuter: { position: 'absolute', top: 0, left: 0, alignItems: 'center' },
    rotateCat90: {
        transform: [{ rotate: '90deg' }],
    },
    catBall: {
        width: CAT_SIZE, height: CAT_SIZE, borderRadius: CAT_SIZE / 2,
        backgroundColor: 'rgba(255,183,77,0.15)',
        borderWidth: 1.5, borderColor: 'rgba(255,167,38,0.3)',
        alignItems: 'center', justifyContent: 'center',
    },
    catEmoji: { fontSize: 28 },
    hintBubble: {
        position: 'absolute',
        top: 4,
        maxWidth: 140,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        backgroundColor: 'rgba(120,70,30,0.92)',
        borderWidth: 1,
        borderColor: 'rgba(255,183,77,0.35)',
    },
    hintText: { color: '#FFF5E6', fontSize: 12, lineHeight: 16 },
    // 部分 RNW 版本 pointerEvents prop 不向 Reanimated 创建的 DOM 节点透传，style 这条兜底
    noTouch: { pointerEvents: 'none' } as object,
    menuWrap: {
        position: 'absolute', alignSelf: 'center',
        borderRadius: 10,
        backgroundColor: 'rgba(120,70,30,0.85)',
        borderWidth: 1, borderColor: 'rgba(255,183,77,0.3)',
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2, paddingVertical: 2,
    },
    menuBtn: { width: BTN_SIZE, height: BTN_SIZE, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
    menuSep: { width: 1, height: 14, backgroundColor: 'rgba(255,183,77,0.2)' },
});
