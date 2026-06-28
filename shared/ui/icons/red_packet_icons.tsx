/** 礼包相关业务图标（SVG） */
import React, { memo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

import type { RedEnvelopeIconProps } from '@/shared/ui/icons/types';

export type { RedEnvelopeIconProps } from '@/shared/ui/icons/types';

/** 红信封图标（viewBox 固定 16×20，width/height 控制渲染尺寸） */
export const RedEnvelopeIcon = memo<RedEnvelopeIconProps>(function RedEnvelopeIcon(props) {
    const width = props.width ?? 16;
    const height = props.height ?? 20;
    return (
        <Svg width={width} height={height} viewBox="0 0 16 20" style={{ marginTop: -2, marginBottom: -2 }}>
            <Rect x="1" y="0" width="14" height="20" rx="1.8" fill="#E11D2E" />
            <Path d="M1 4 L8 10 L15 4 L15 20 L1 20 Z" fill="#C91828" />
            <Path d="M1 4 L8 10 L15 4" fill="none" stroke="#FF6B6B" strokeWidth="0.8" strokeLinejoin="round" />
            <Path d="M4 20 L8 13 L12 20" fill="none" stroke="#FFB020" strokeWidth="0.8" strokeLinejoin="round" />
            <Rect x="5.4" y="5" width="5.2" height="6" rx="0.8" fill="#FFD166" />
            <Path d="M6.5 8 H9.5 M8 6.4 V9.6" stroke="#B91C1C" strokeWidth="0.65" strokeLinecap="round" />
        </Svg>
    );
});

/** 纸币图标 */
export function DollarBillsIcon() {
    return (
        <Svg width={16} height={16} viewBox="0 0 16 16">
            <Rect
                x="2.3" y="5.2" width="10.6" height="6.9" rx="0.8"
                fill="#D97706" opacity="0.9" transform="rotate(-8 7.6 8.65)"
            />
            <Rect x="3.2" y="4.1" width="10.6" height="6.9" rx="0.8" fill="#F59E0B" transform="rotate(7 8.5 7.55)" />
            <Rect x="2" y="5.8" width="11.8" height="7" rx="0.9" fill="#FBBF24" />
            <Path d="M3.4 7.1 C4.2 7.1 4.2 6.5 4.2 6.5 H11.6 C11.6 6.5 11.6 7.1 12.4 7.1 V11.5 C11.6 11.5 11.6 12.1 11.6 12.1 H4.2 C4.2 12.1 4.2 11.5 3.4 11.5 Z" fill="#FEF3C7" />
            <Rect x="6.2" y="5.8" width="3.4" height="7" fill="#F59E0B" opacity="0.7" />
            <Path d="M7.9 7 V11 M7 7.8 C7 7.1 8.9 7.1 8.9 7.9 C8.9 8.8 6.9 8.4 6.9 9.5 C6.9 10.4 8.8 10.4 8.8 9.6" stroke="#92400E" strokeWidth="0.65" fill="none" strokeLinecap="round" />
            <Path d="M4.4 9.3 H5.6 M10.4 9.3 H11.6" stroke="#92400E" strokeWidth="0.6" strokeLinecap="round" />
        </Svg>
    );
}

/** 右上角箭头（外链/跳转提示） */
export function UpRightArrowIcon({ color }: { color: string }) {
    return (
        <Svg width={11} height={11} viewBox="0 0 14 14">
            <Path
                d="M4 3.2 H10.8 V10 M10.4 3.6 L3.2 10.8"
                fill="none"
                stroke={color}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}
