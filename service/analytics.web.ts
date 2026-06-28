export { AnalyticsEvents } from '@/service/analytics_events';

export function logEvent(_event: string, _params?: Record<string, unknown>): void {}

export function logScreenView(_screenName: string): void {}

export function setUserProperties(_userId?: number | string, _namespace?: number | string): void {}

