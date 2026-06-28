/**
 * 平台检测常量 — 屏幕尺寸、操作系统判断、运行环境标识。
 * 所有平台相关判断统一从此模块导入，禁止在业务代码中直接 Platform.OS === 'xxx'。
 */
import Constants from 'expo-constants';
import { Dimensions, Platform } from 'react-native';

/** 屏幕宽度 */
export const SCREEN_WIDTH = Dimensions.get('window').width;

/** 屏幕高度 */
export const SCREEN_HEIGHT = Dimensions.get('window').height;

/** 当前平台标识，用于 switch 分支 */
export const PLATFORM = Platform.OS;

/** 当前是否为 Web 平台 */
export const IS_WEB = Platform.OS === 'web';

/** 当前是否为 Android 平台 */
export const IS_ANDROID = Platform.OS === 'android';

/** 当前是否为 iOS 平台 */
export const IS_IOS = Platform.OS === 'ios';

/** 当前是否在 Expo Go 中运行 */
export const IS_EXPO_GO = Constants.appOwnership === 'expo';

/** Expo Go + Android 环境下需跳过原生通知（不支持） */
export const SKIP_NATIVE_NOTIFY = IS_EXPO_GO && IS_ANDROID;
