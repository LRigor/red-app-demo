import * as Haptics from 'expo-haptics'; // 触觉反馈（震动）

import { IS_WEB } from '@/shared/consts/platform';
import { STORAGE_KEY_VIBRATION_ENABLED } from '@/shared/consts/storage_keys';
import { getSettingBool } from '@/service/db/settings_repo'; // SQLite 同步读取震动开关

/** 检查震动是否启用 */
function isVibrationOff() { return IS_WEB || !getSettingBool(STORAGE_KEY_VIBRATION_ENABLED, true); }

/** 轻触反馈，用于普通按钮点击 */
export function hapticLight() {
    if (isVibrationOff()) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export function hapticSelection() {
  if (isVibrationOff()) return;
  void Haptics.selectionAsync();
}

export function hapticMedium() {
  if (isVibrationOff()) return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export function hapticHeavy() {
  if (isVibrationOff()) return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

export function hapticSuccess() {
  if (isVibrationOff()) return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

export function hapticWarning() {
  if (isVibrationOff()) return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

export function hapticError() {
  if (isVibrationOff()) return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}
