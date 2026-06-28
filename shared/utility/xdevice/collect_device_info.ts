// 采集设备与运行时信息（与个人中心「设备信息」弹窗同源，供弹窗与 App 状态页复用）

import * as Application from 'expo-application';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import { IS_ANDROID, IS_IOS } from '@/shared/consts/platform';
import { DEFAULT_CHANNEL_TYPES } from '@/shared/consts/channel'; // 默认订阅频道类型
import { APP_CONFIG } from '@/shared/consts/config';
import {
    getActiveApiBase,
    getActiveRoot,
    getActiveWsUrl,
    getCombinedRoots,
    getDiscoveredRoots,
    getDiscoveryVersion,
    getLastSwap,
    getBrokenRoots,
} from '@/service/endpoints/active_root';
import { getAppVersion } from '@/shared/consts/profile';
import { getDeviceId } from '@/service/device_id'; // 与登录/WS 同源：Web 用 localStorage 等多层持久化，禁止自建 SecureStore UUID
import type { DeviceInfoRow } from '@/shared/types/device_info';

async function getInstallationId(): Promise<string | null> {
    if (IS_IOS) {
        return await Application.getIosIdForVendorAsync();
    }
    if (IS_ANDROID) {
        return Application.getAndroidId();
    }
    return null;
}

function deviceTypeLabel(type: Device.DeviceType | null): string {
    switch (type) {
        case Device.DeviceType.PHONE: return '手机';
        case Device.DeviceType.TABLET: return '平板';
        case Device.DeviceType.DESKTOP: return '桌面';
        case Device.DeviceType.TV: return '电视';
        default: return '未知';
    }
}

function formatBytes(bytes: number): string {
    const gb = bytes / (1024 * 1024 * 1024);
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

/** 与个人中心「设备信息」弹窗相同的字段列表 */
export async function collectDeviceInfoRows(): Promise<DeviceInfoRow[]> {
    const [deviceId, vendorId] = await Promise.all([
        getDeviceId(),
        getInstallationId(),
    ]);
    const baseRoots = APP_CONFIG.rootDomains;
    const activeRoot = getActiveRoot();
    return [
        { label: '设备唯一标识', value: deviceId },
        { label: 'Vendor ID', value: vendorId },
        { label: '品牌', value: Device.brand },
        { label: '制造商', value: Device.manufacturer },
        { label: '型号名称', value: Device.modelName },
        { label: '型号 ID', value: Device.modelId },
        { label: '设备名称', value: Device.deviceName },
        { label: '设备类型', value: deviceTypeLabel(Device.deviceType) },
        { label: '系统', value: Device.osName },
        { label: '系统版本', value: Device.osVersion },
        { label: '构建版本', value: Device.osBuildId },
        { label: '内部版本', value: Device.osInternalBuildId },
        { label: '平台 API', value: Device.platformApiLevel?.toString() },
        { label: '总内存', value: Device.totalMemory ? formatBytes(Device.totalMemory) : null },
        { label: '支持设备', value: Device.isDevice ? '真机' : '模拟器' },
        { label: 'App 名称', value: Application.applicationName },
        { label: 'App ID', value: Application.applicationId },
        { label: 'App 版本', value: getAppVersion() },
        { label: 'Native 版本', value: Application.nativeApplicationVersion },
        { label: 'Native Build', value: Application.nativeBuildVersion },
        {
            label: '渠道来源',
            value: APP_CONFIG.channel ? `代理包（${APP_CONFIG.channel}）` : '官方包',
        },
        { label: '底座版本 (appId)', value: `v${APP_CONFIG.appId}` },
        { label: '当前域名', value: activeRoot },
        { label: `底座域名(${baseRoots.length}条)`, value: baseRoots.join('\n') },
        { label: '代理标识 (channel)', value: APP_CONFIG.channel || '—' },
        { label: 'Platform OS', value: Platform.OS },
        { label: 'Platform Version', value: String(Platform.Version) },
        { label: 'OTA Available', value: 'false' },
        { label: 'OTA', value: 'Demo disabled' },
        { label: 'OTA URL', value: Constants.expoConfig?.updates?.url ?? '未配置' },
    ];
}

/** 运行时配置（.env → APP_CONFIG），独立于设备信息，在「应用配置」弹窗中展示 */
export function collectAppConfigRows(): DeviceInfoRow[] {
    const activeRoot = getActiveRoot();
    const lastSwap = getLastSwap();
    const discoveredRoots = getDiscoveredRoots();
    const brokenRoots = getBrokenRoots();
    return [
        { label: '── 域名容灾 ──', value: '' },
        { label: '当前 active root', value: activeRoot },
        { label: '编译期 roots', value: APP_CONFIG.rootDomains.join(', ') },
        { label: 'Discovery roots', value: discoveredRoots.length > 0 ? discoveredRoots.join(', ') : '—（未拉到）' },
        { label: 'Discovery version', value: getDiscoveryVersion() > 0 ? String(getDiscoveryVersion()) : '—' },
        { label: '合并后 roots', value: getCombinedRoots().join(', ') },
        { label: '本次启动坏域', value: brokenRoots.length > 0 ? brokenRoots.join(', ') : '—' },
        {
            label: '上次 swap',
            value: lastSwap
                ? `${lastSwap.from} → ${lastSwap.to} @ ${new Date(lastSwap.at).toLocaleString()}\n原因: ${lastSwap.reason}`
                : '—（从未切换）',
        },
        { label: '── 连接配置 ──', value: '' },
        { label: 'API 地址', value: getActiveApiBase() },
        { label: 'Web 地址', value: APP_CONFIG.webBaseUrl },
        { label: 'WS 地址', value: getActiveWsUrl() },
        { label: 'CF 前缀', value: APP_CONFIG.cfPrefix },
        { label: '── 业务配置 ──', value: '' },
        { label: '命名空间 (ns)', value: String(APP_CONFIG.namespace) },
        { label: 'App ID', value: String(APP_CONFIG.appId) },
        { label: '默认频道类型', value: DEFAULT_CHANNEL_TYPES.join(', ') },
        { label: '时区偏移', value: 'UTC+7' },
        { label: 'APK 渠道 (channel)', value: APP_CONFIG.channel || '—' },
        { label: '开发者面板', value: APP_CONFIG.profileDeveloperSectionEnabled ? '显示' : '隐藏' },
        { label: '── 分页配置 ──', value: '' },
        { label: '帖子列表', value: String(APP_CONFIG.forumNodeTopicPageSize) },
        { label: '回复列表', value: String(APP_CONFIG.forumReplyPageSize) },
        { label: '频道消息', value: String(APP_CONFIG.channelMessagePageSize) },
        { label: '通知列表', value: String(APP_CONFIG.messagePageSize) },
        { label: '活动订单', value: String(APP_CONFIG.activityOrderPageSize) },
        { label: '礼包记录', value: String(APP_CONFIG.redLogPageSize) },
        { label: '道具流水', value: String(APP_CONFIG.itemLogPageSize) },
    ];
}
