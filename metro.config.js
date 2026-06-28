const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);

config.resolver.assetExts = Array.from(new Set([
  ...config.resolver.assetExts,
  "webp",
  "tgs",
]));

// 生产打包时将 app/test/ 下的测试页面 resolve 到空组件 stub，避免打入测试依赖
const stripTestRoutes = process.env.EXPO_PUBLIC_PROFILE_DEVELOPER_SECTION === "false";
if (stripTestRoutes) {
  const testDir = path.resolve(__dirname, "app", "test") + path.sep;
  const stubFile = path.resolve(__dirname, "shared", "test_route_stub.js");

  config.resolver.resolveRequest = (context, moduleName, platform) => {
    const resolved = context.resolveRequest(context, moduleName, platform);
    if (resolved?.type === "sourceFile" && resolved.filePath?.startsWith(testDir)) {
      const basename = path.basename(resolved.filePath);
      if (basename !== "_layout.tsx") {
        return { type: "sourceFile", filePath: stubFile };
      }
    }
    return resolved;
  };
}

module.exports = withUniwindConfig(config, {
  cssEntryFile: "./global.css",
});
