/** ç”¨æˆ·ä¿¡æ¯ï¼ˆä¸ŽåŽç«¯ dto.AuthUser å¯¹åº”ï¼‰ */
export interface AuthUser {
  id: number;
  username?: string;   // ç”¨æˆ·åï¼ˆå¯ä¸ºç©ºï¼Œç”¨æˆ·è‡ªè¡Œè®¾ç½®ï¼‰
  nickname: string;
  avatar: string;
  bio?: string;
  email?: string;      // å·²ç»‘å®šçš„é‚®ç®±ï¼ˆç©º=æœªç»‘å®šï¼‰
  source?: string;     // H5 è½åœ°é¡µåŸŸåï¼ˆå¦‚ 2603-red-h5.yn889.netï¼‰
  regType?: string;    // æ³¨å†Œæ–¹å¼ï¼šdevice / email / platform
  channel?: string;    // æŽ¨å¹¿æ¸ é“æ ‡è¯†ï¼ˆå¦‚ agent_001ï¼‰
  adSource?: string;   // å¹¿å‘Šå¹³å°æ¥æºï¼šnone / facebook / tiktok
  hasPhone?: boolean;  // æ˜¯å¦ç»‘å®šäº†å¹³å°æ‰‹æœºå·
  hasPassword?: boolean; // æ˜¯å¦å·²è®¾ç½®å¯†ç ï¼ˆæœ‰ç”¨æˆ·åæ—¶å¯ç”¨ç”¨æˆ·å+å¯†ç ç™»å½•ï¼‰
  queryParams?: string; // æ³¨å†Œæ—¶çš„å®Œæ•´ query stringï¼ˆH5 query + å‰ªè´´æ¿ + fb è½åœ°é¡µå‚æ•°ï¼›æ¥è‡ª user_source.query_paramsï¼‰
}

/** æ›´æ–°ç”¨æˆ·èµ„æ–™è¯·æ±‚ä½“ */
export interface UpdateProfilePayload {
  nickname: string;
  bio?: string;
}

/** ç™»å½•è¿”å›žç»“æžœï¼ˆè®¾å¤‡ç™»å½•/é‚®ç®±ç™»å½•/å¹³å°ç™»å½•é€šç”¨ï¼‰ */
export interface DeviceLoginResult {
  token: string;
  user: AuthUser;
  /** 801 è¿›å…¥ App å‘å¥–å¼¹çª—ï¼ˆlaunch_popup=1 ä¸”æœ¬æ¬¡æ–°å‘æ”¾æ—¶è¿”å›žï¼‰ */
  entryIdrBonus?: { amount: number };
}

/** ç”¨æˆ·ä¼šè¯çŠ¶æ€ï¼ˆSWR ç®¡ç†ï¼‰ */
export interface UserSession {
  user: AuthUser | null;
  token: string | null;
  loggedOut: boolean;
}

// â”€â”€ ç»‘å®šé‚®ç®±ï¼ˆHeadless Hook æŽ¥å£ï¼‰ â”€â”€

/** ç»‘å®šé‚®ç®±è¡¨å•çŠ¶æ€ */
export interface BindEmailForm {
  email: string;
  password: string;
  confirmPassword: string;
  submitting: boolean;
  error: string;
  showPassword: boolean;
  showConfirmPassword: boolean;
  unbindDialogOpen: boolean;
  unbindPassword: string;
  showUnbindPassword: boolean;
  unbinding: boolean;
}

/** useBindEmail è¿”å›žå€¼ = Skin ç»„ä»¶çš„ Props */
export interface BindEmailState {
  isChange: boolean;
  pageTitle: string;
  f: BindEmailForm;
  isDisabled: boolean;
  setField: (updater: (draft: BindEmailForm) => void) => void;
  handleSubmit: () => void;
  handleUnbind: () => void;
  handleBackPress: () => void;
}

// â”€â”€ é‚®ç®±ç™»å½•ï¼ˆHeadless Hook æŽ¥å£ï¼‰ â”€â”€

export interface EmailLoginForm {
  account: string;
  password: string;
  showPassword: boolean;
  submitting: boolean;
  error: string;
}

export interface EmailLoginState {
  f: EmailLoginForm;
  isDisabled: boolean;
  setField: (updater: (draft: EmailLoginForm) => void) => void;
  handleSubmit: () => void;
  handleBackPress: () => void;
}

// â”€â”€ é‚®ç®±æ³¨å†Œï¼ˆHeadless Hook æŽ¥å£ï¼‰ â”€â”€

export interface EmailRegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  showConfirm: boolean;
  submitting: boolean;
  error: string;
  touched: { email: boolean; password: boolean; confirm: boolean };
}

export interface EmailRegisterState {
  f: EmailRegisterForm;
  isDisabled: boolean;
  emailValid: boolean;
  passwordValid: boolean;
  confirmValid: boolean;
  setField: (updater: (draft: EmailRegisterForm) => void) => void;
  handleSubmit: () => void;
  handleBackPress: () => void;
}

// â”€â”€ å¹³å°ç™»å½•ï¼ˆHeadless Hook æŽ¥å£ï¼‰ â”€â”€

export interface PlatformLoginForm {
  platforms: import('@/shared/types/game').GamePlatform[];
  selectedPlatform: import('@/shared/types/game').GamePlatform | null;
  phone: string;
  loadingPlatforms: boolean;
  submitting: boolean;
  error: string;
  activeIndex: number;
}

// â”€â”€ ç™»å½•é¡µï¼ˆHeadless Hook æŽ¥å£ï¼‰ â”€â”€

/** ç™»å½•é¡µ Hook è¿”å›žå€¼ = Skin ç»„ä»¶çš„ Props */
export interface LoginPageState {
    loading: boolean;
    /** è¯­è¨€é¢æ¿æ˜¯å¦æŒ‚è½½ */
    langPickerMounted: boolean;
    /** è¯­è¨€é¢æ¿é®ç½©åŠ¨ç”»æ ·å¼ï¼ˆuseAnimatedStyle è¿”å›žå€¼ï¼‰ */
    overlayAnimStyle: any;
    /** è¯­è¨€é¢æ¿åº•éƒ¨è¡¨å•åŠ¨ç”»æ ·å¼ */
    sheetAnimStyle: any;
    openLangPicker: () => void;
    closeLangPicker: () => void;
    /** é£Žæ ¼é¢æ¿æ˜¯å¦æŒ‚è½½ */
    styleMounted: boolean;
    /** å½“å‰é€‰ä¸­çš„ä¸»é¢˜é£Žæ ¼ ID */
    currentAccent: string;
    /** é£Žæ ¼é¢æ¿é®ç½©åŠ¨ç”»æ ·å¼ */
    styleOverlayAnim: any;
    /** é£Žæ ¼é¢æ¿åº•éƒ¨è¡¨å•åŠ¨ç”»æ ·å¼ */
    styleSheetAnim: any;
    openStylePicker: () => void;
    closeStylePicker: () => void;
    /** å·²æœ‰è´¦æˆ·çš„æ˜µç§°ï¼ˆæœ‰å€¼æ—¶æŒ‰é’®æ˜¾ç¤ºå¿«é€Ÿç™»å½•ï¼Œæ— å€¼æ—¶æ˜¾ç¤ºæ¸¸å®¢è¿›å…¥ï¼‰ */
    existingNickname: string | null;
    loginName: string;
    setLoginName: (value: string) => void;
    handleToggleTheme: () => void;
    handleGuestLogin: () => void;
    handlePlatformLogin: () => void;
    handleEmailLogin: () => void;
}

export interface PlatformLoginState {
  f: PlatformLoginForm;
  isDisabled: boolean;
  phonePrefix: string;
  currentPlatform: import('@/shared/types/game').GamePlatform | null;
  cardWidth: number;
  bannerHeight: number;
  snapInterval: number;
  cardScrollRef: React.RefObject<import('react-native').ScrollView | null>;
  resolveUrl: (url: string) => string;
  setField: (updater: (draft: PlatformLoginForm) => void) => void;
  handlePhoneChange: (raw: string) => void;
  handleSubmit: () => void;
  handleBackPress: () => void;
  handleScrollEnd: (e: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) => void;
  handleScroll: (e: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) => void;
  navigateTo: (direction: 'prev' | 'next') => void;
  handleVisitUrl: (url: string) => void;
}

