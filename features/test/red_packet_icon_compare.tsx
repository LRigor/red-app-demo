import React from 'react';
import { Text, View } from 'react-native';

export function CanvasStatusIcon({ size }: { isLive?: boolean; size: number }) {
    return (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: Math.max(10, size * 0.35) }}>✦</Text>
        </View>
    );
}

export function CanvasSkinHeaderIcon({ size }: { tier?: number; size: number }) {
    return (
        <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: Math.max(10, size * 0.32) }}>RP</Text>
        </View>
    );
}
