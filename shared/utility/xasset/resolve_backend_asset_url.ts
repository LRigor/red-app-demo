import { IS_MOCK_BACKEND } from '@/shared/consts/mock_mode';
import { getActiveApiBase } from '@/service/endpoints/active_root';

import { buildMockDataUri } from './mock_data_uri';

export function resolveBackendAssetUrl(raw: string | undefined, fallbackLabel = 'asset'): string {
  if (!raw) return '';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:')) {
    return raw;
  }
  if (IS_MOCK_BACKEND) {
    return buildMockDataUri(fallbackLabel);
  }
  const base = getActiveApiBase().replace(/\/$/, '');
  return `${base}${raw.startsWith('/') ? raw : `/${raw}`}`;
}
