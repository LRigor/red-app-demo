/**
 * H5 运行时配置（Rancher ConfigMap 可挂载覆盖）。
 * 本地 dev 留空，由 .env 的 EXPO_PUBLIC_* 兜底。
 * 字段说明见 manifest/k8s/README.md
 */
window.__APP_CONFIG__ = window.__APP_CONFIG__ || {
  rootDomains: '',
  rescueUrls: '',
  apiUrl: '',
  wsUrl: '',
  defaultLocale: '',
  defaultTheme: '',
  defaultThemeMode: '',
  source: '',
  otaUrl: '',
  profileDeveloperSection: null,
}
