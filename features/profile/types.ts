import type { AuthUser } from '@/shared/types/auth'; // 用户模型
import type { PlatformWithInfo } from '@/shared/types/game'; // 平台+绑定+游戏详情聚合

/** 个人中心页面 UI 状态 */
export interface ProfileUiState {
    /** 彩蛋解锁：当 EXPO_PUBLIC_PROFILE_DEVELOPER_SECTION 为 false 时，连点版本号进入开发者区块 */
    devMode: boolean;
    showDeviceInfo: boolean;
    showAppConfig: boolean;
    showLanguagePicker: boolean;
    refreshing: boolean;
    loggingOut: boolean;
}

/** useProfilePage 返回值 = Skin 组件的 Props */
export interface ProfilePageState {
    ui: ProfileUiState;
    setUi: (updater: (draft: ProfileUiState) => void) => void;
    /** 底部版本号连点（仅在 env 关闭开发者区块时用于解锁） */
    onVersionTap: () => void;
    handleRefresh: () => void;
    handleLogout: () => void;
}

/** useProfileView 返回值 = ProfileViewSkin 的 Props */
export interface ProfileViewState {
    user: AuthUser | null;
    isLoading: boolean;
    platforms: PlatformWithInfo[];
    activePlatformIdx: number;
    setActivePlatformIdx: (idx: number) => void;
    loadingPlatforms: boolean;
    boundPlatforms: PlatformWithInfo[];
    activePlatform: PlatformWithInfo | null;
    copyValue: (value: string) => void;
    handleGoBack: () => void;
}

/** useProfileEdit 返回值 = ProfileEditSkin 的 Props */
export interface ProfileEditState {
    user: AuthUser | null;
    name: string;
    bio: string;
    nameError: string;
    submitError: string;
    submitting: boolean;
    isSubmitDisabled: boolean;
    handleNameChange: (value: string) => void;
    handleBioChange: (value: string) => void;
    handleSubmit: () => void;
}

/** useProfilePassword 返回值 = ProfilePasswordSkin 的 Props */
export interface ProfilePasswordState {
    password: string;
    confirm: string;
    error: string;
    submitting: boolean;
    showPassword: boolean;
    showConfirm: boolean;
    isSubmitDisabled: boolean;
    handlePasswordChange: (text: string) => void;
    handleConfirmChange: (text: string) => void;
    toggleShowPassword: () => void;
    toggleShowConfirm: () => void;
    handleSubmit: () => void;
}

/** useProfileUsername 返回值 = ProfileUsernameSkin 的 Props */
export interface ProfileUsernameState {
    value: string;
    error: string;
    submitting: boolean;
    isSubmitDisabled: boolean;
    handleChangeText: (text: string) => void;
    handleSubmit: () => void;
}

/** useProfileEmail 返回值 = ProfileEmailSkin 的 Props */
export interface ProfileEmailState {
    value: string;
    error: string;
    submitting: boolean;
    isSubmitDisabled: boolean;
    hasEmail: boolean;
    unbindDialogOpen: boolean;
    unbindPassword: string;
    showUnbindPassword: boolean;
    unbinding: boolean;
    handleChangeText: (text: string) => void;
    handleSubmit: () => void;
    openUnbindDialog: () => void;
    closeUnbindDialog: () => void;
    setUnbindPassword: (text: string) => void;
    toggleShowUnbindPassword: () => void;
    handleUnbind: () => void;
}
