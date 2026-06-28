import { API_DIALOG_LIST } from '@/shared/consts/api_paths';
import { apiGet } from './';

import type { DialogListResponse } from '@/shared/types/dialog';

export type { DialogItem, DialogPeerType } from '@/shared/types/dialog';

export async function fetchDialogList(): Promise<DialogListResponse> {
  return apiGet<DialogListResponse>(API_DIALOG_LIST);
}
