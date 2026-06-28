import { createAudioPlayer } from 'expo-audio'; // 短音效播放（与 game_kit 无关的通用封装）

import { STORAGE_KEY_SOUND_ENABLED } from '@/shared/consts/storage_keys';
import { getSettingBool } from '@/service/db/settings_repo'; // SQLite 同步读取声音开关

/**
 * 播放一次性短音效：播完后卸载监听并释放播放器，避免泄漏。
 * 受全局「声音」开关控制，关闭时静默跳过。
 * @param assetModule Metro `require('@/assets/...')` 的返回值
 */
export async function playOneShotSound(assetModule: number): Promise<void> {
  if (!getSettingBool(STORAGE_KEY_SOUND_ENABLED, true)) return;
  let player: ReturnType<typeof createAudioPlayer> | null = null;
  let subscription: { remove: () => void } | null = null;
  try {
    player = createAudioPlayer(assetModule);
    subscription = player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        subscription?.remove();
        player?.remove();
      }
    });
    player.play();
  } catch {
    // 播放失败时静默（如无扬声器权限等）
  }
}
