import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { IS_WEB } from '@/shared/consts/platform';
import type { GamePlatform } from '@/shared/types/game';

/** 首次加载蒙层最长显示时间（ms），超时自动隐藏 */
const LOADING_TIMEOUT = 5000;

let RNWebView: any = null;
if (!IS_WEB) {
    RNWebView = require('react-native-webview').WebView;
}

function WebIframe({
    url,
    visible,
    onLoad,
    onError,
}: {
    url: string;
    visible: boolean;
    onLoad: () => void;
    onError: () => void;
}) {
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const savedUrlRef = useRef(url);

    useEffect(() => {
        savedUrlRef.current = url;
    }, [url]);

    // 隐藏时卸载 iframe 内容，避免后台 H5 游戏持续占用 CPU/GPU
    useEffect(() => {
        const el = iframeRef.current;
        if (!el) return;
        if (visible) {
            const target = savedUrlRef.current;
            if (target && el.src !== target) {
                el.src = target;
            }
        } else if (el.src !== 'about:blank') {
            el.src = 'about:blank';
        }
    }, [visible]);

    return (
        <iframe
            ref={iframeRef}
            src={visible ? url : 'about:blank'}
            onLoad={onLoad}
            onError={onError}
            style={
                {
                    display: visible ? 'block' : 'none',
                    flex: 1,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    pointerEvents: visible ? 'auto' : 'none',
                } as any
            }
            allow="autoplay; fullscreen; gamepad"
        />
    );
}

interface Props {
    platform: GamePlatform;
    /** true = 全屏可见可交互；false = 隐藏但保持 WebView 进程存活 */
    visible: boolean;
}

/**
 * WebView 保活：竖屏视口下铺满 shell，不 CSS 旋转游戏层（产品定稿）。
 */
export default memo(function ViewGameWebView({ platform, visible }: Props) {
    const webViewRef = useRef<any>(null);
    const [firstLoading, setFirstLoading] = useState(true);
    const loadedOnce = useRef(false);

    const url = platform.h5Url || platform.url || '';

    const handleLoadEnd = useCallback(() => {
        if (!loadedOnce.current) {
            loadedOnce.current = true;
            setFirstLoading(false);
        }
    }, []);
    const handleError = useCallback(() => {
        if (!loadedOnce.current) {
            loadedOnce.current = true;
            setFirstLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!firstLoading) return;
        const t = setTimeout(() => {
            loadedOnce.current = true;
            setFirstLoading(false);
        }, LOADING_TIMEOUT);
        return () => clearTimeout(t);
    }, [firstLoading]);

    if (!url) return null;

    return (
        <View
            style={[S.container, visible ? S.visible : S.hidden]}
            pointerEvents={visible ? 'auto' : 'none'}
        >
            {IS_WEB ? (
                <WebIframe url={url} visible={visible} onLoad={handleLoadEnd} onError={handleError} />
            ) : RNWebView ? (
                <RNWebView
                    ref={webViewRef}
                    source={{ uri: url }}
                    style={S.webview}
                    pointerEvents={visible ? 'auto' : 'none'}
                    scrollEnabled={visible}
                    onLoadEnd={handleLoadEnd}
                    onError={handleError}
                    cacheEnabled
                    cacheMode="LOAD_DEFAULT"
                    androidLayerType="hardware"
                    renderToHardwareTextureAndroid
                    overScrollMode="never"
                    setSupportMultipleWindows={false}
                    showsHorizontalScrollIndicator={false}
                    showsVerticalScrollIndicator={false}
                    allowsInlineMediaPlayback
                    mediaPlaybackRequiresUserAction={false}
                    javaScriptEnabled
                    domStorageEnabled
                    startInLoadingState={false}
                    allowsFullscreenVideo={false}
                    mixedContentMode="compatibility"
                />
            ) : null}

            {firstLoading && visible && (
                <View style={S.loadingOverlay}>
                    <ActivityIndicator size="large" color="#fff" />
                    <Text style={S.loadingText}>加载中...</Text>
                </View>
            )}
        </View>
    );
});

const S = StyleSheet.create({
    container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998, backgroundColor: '#000' },
    visible: { opacity: 1 },
    hidden: {
        opacity: 0,
        width: 0,
        height: 0,
        overflow: 'hidden',
        top: -9999,
        zIndex: -1,
    },
    webview: { flex: 1 },
    loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
    loadingText: { color: '#fff', fontSize: 14, marginTop: 12 },
});
