import React, { memo, useEffect, useState } from 'react';
import { Image, InteractionManager, Platform, View, type ImageProps } from 'react-native';

type Props = ImageProps & {
  delayMs?: number;
  placeholderColor?: string;
};

/**
 * Native 列表图片懒加载：先占位，等页面转场/首帧交互结束后再触发图片解码。
 */
export default memo(function LazyImage({ delayMs, placeholderColor = 'rgba(0,0,0,0.06)', style, className, source, ...rest }: Props) {
  const [ready, setReady] = useState(Platform.OS === 'web');

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const task = InteractionManager.runAfterInteractions(() => {
      timer = setTimeout(() => {
        if (!cancelled) setReady(true);
      }, delayMs ?? (Platform.OS === 'android' ? 120 : 0));
    });
    return () => {
      cancelled = true;
      task.cancel();
      if (timer) clearTimeout(timer);
    };
  }, [delayMs]);

  return (
    <View className={className} style={[style, { backgroundColor: placeholderColor, overflow: 'hidden' }]}>
      {ready && (
        <Image
          source={source}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' }}
          {...rest}
        />
      )}
    </View>
  );
});
