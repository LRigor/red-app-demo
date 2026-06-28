import { ScrollViewStyleReset } from 'expo-router/html';

import { defaultLocale } from '@/shared/consts/i18n';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="referrer" content="strict-origin-when-cross-origin" />

        {/* PWA：添加到主屏幕后以 standalone 启动（无浏览器 chrome）。
            iOS Safari 不读 manifest 的 display，需要这三个 apple-* meta 才能生效。 */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Angpao Free" />
        <meta name="theme-color" content="#000000" />

        {/* 
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native. 
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
        <ScrollViewStyleReset />

        {/* Using raw CSS styles as an escape-hatch to ensure the background color never flickers in dark-mode. */}
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
        {/*
          预声明图标字体的 @font-face 规则（fonts 来自 public/fonts/ 静态目录）。
          ⚠️ 关键：id 必须是 "expo-generated-fonts"——expo-font 的 Font.isLoaded() 只检查
          这个特定 id 的 <style> 内的 CSS 规则（见 node_modules/expo-font/src/ExpoFontLoader.web.ts）。
          用这个 id 后，Font.isLoaded('MaterialCommunityIcons' 等) 立即返回 true，
          @expo/vector-icons 的 componentDidMount 跳过 Font.loadAsync，
          彻底避免 fontfaceobserver 的 6s 超时 unhandled rejection。
          浏览器会按需延迟加载这些 TTF（font-display:block 保证首次渲染时字形正确）。
        */}
        <style id="expo-generated-fonts" dangerouslySetInnerHTML={{ __html: iconFontFaces }} />
        <script src="/config.js" />
        {/* Add any additional <head> elements that you want globally available on web... */}
      </head>
      <body>{children}</body>
    </html>
  );
}

// ⚠️ font-family 名称必须与 @expo/vector-icons 内部注册的完全一致
// 见 node_modules/@expo/vector-icons/build/*.js 中 createIconSet(glyphMap, <font-name>, font) 的第二个参数：
//   MaterialCommunityIcons.js → 'material-community'（kebab-case，不是驼峰）
//   FontAwesome.js           → 'FontAwesome'
//   Entypo.js                → 'entypo'（小写，不是驼峰）
// 名字写错 = expo-font 的 Font.isLoaded() 返回 false，仍会触发 Font.loadAsync 超时
const iconFontFaces = `
@font-face {
  font-family: 'material-community';
  src: url('/fonts/MaterialCommunityIcons.ttf') format('truetype');
  font-display: block;
}
@font-face {
  font-family: 'FontAwesome';
  src: url('/fonts/FontAwesome.ttf') format('truetype');
  font-display: block;
}
@font-face {
  font-family: 'entypo';
  src: url('/fonts/Entypo.ttf') format('truetype');
  font-display: block;
}`;

const responsiveBackground = `
/* H5 手机模拟器：桌面浏览器下限制宽度居中，模拟手机屏幕 */
html {
  height: 100%;
  display: flex;
  justify-content: center;
  background: linear-gradient(135deg, #fce4ec 0%, #f3e5f5 25%, #e8eaf6 50%, #e0f7fa 75%, #fff3e0 100%) !important;
  background-attachment: fixed !important;
}

body {
  background-color: #fff !important;
  width: 100%;
  max-width: 430px !important;
  min-height: 100%;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04);
  border-radius: 12px;
  margin: 0 auto !important;
}

#root {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 430px !important;
  min-height: 100%;
  height: 100%;
  margin: 0 auto !important;
  overflow: hidden;
  position: relative;
}

/* Uniwind 加载前：跟随系统偏好 */
@media (prefers-color-scheme: dark) {
  html:not(.light) {
    background: linear-gradient(135deg, #37222a 0%, #2a2235 25%, #222838 50%, #1e3133 75%, #332a1e 100%) !important;
  }
  html:not(.light) body {
    background-color: #000 !important;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
  }
}

/* Uniwind 加载后：通过 html 类名控制，覆盖系统偏好 */
html.dark {
  background: linear-gradient(135deg, #37222a 0%, #2a2235 25%, #222838 50%, #1e3133 75%, #332a1e 100%) !important;
}
html.dark body {
  background-color: #000 !important;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
}
html.light {
  background: linear-gradient(135deg, #fce4ec 0%, #f3e5f5 25%, #e8eaf6 50%, #e0f7fa 75%, #fff3e0 100%) !important;
}
html.light body {
  background-color: #fff !important;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.04);
}

/* 真实手机上不需要限制，全屏展示 */
@media (max-width: 430px) {
  html, html.dark, html.light {
    background: none !important;
  }
  body {
    max-width: 100% !important;
    box-shadow: none;
    border-radius: 0;
  }
  #root {
    max-width: 100% !important;
  }
}`;
