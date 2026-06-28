/**
 * 礼包卡片业务 hook：抢包请求、本地叠加份数、结果弹窗与礼包雨。
 *
 * 架构要点（DB-first）：
 * - rank 数据来自 WS 推送 → DB → props.data.rank，不再独立 fetchRedRank
 * - handleGrab 通过 ref 读取可变状态，依赖数组最小化，避免 handlers 频繁重建
 * - model 的 useMemo 按基本类型字段拆开依赖，避免对象引用导致虚假重建
 */
import type { Draft } from 'immer';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSWRConfig } from 'swr';
import { useImmerReducer } from 'use-immer';

import { SWR_RED_PACKET_QUOTA } from '@/shared/consts/swr_keys';
import { SWR_WALLET_INFO } from '@/shared/consts/swr_keys';
import { RED_PACKET_API_ERR_ACCOUNT_NOT_BOUND, RED_PACKET_API_ERR_NO_QUOTA } from './consts';
import { useTutorialMediaConfig } from '@/features/tutorial/use_tutorial_media_config';
import { AnalyticsEvents, logEvent } from '@/service/analytics';
import { ApiError } from '@/service/api';
import { grabRedPacket } from '@/service/api/api_red_packet';
import { hapticLight, hapticMedium, hapticSuccess } from '@/shared/utility/xhaptic';
import { playOneShotSound } from '@/shared/utility/xaudio/play_one_shot_sound';
import { AUDIO_STATIC_COIN } from '@/shared/utility/xaudio/static_sound_assets';
import { parseMediaKind } from '@/shared/utility/xmedia/parse_media_kind';

import type {
    RedPacketBindTutorialPage,
    RedPacketCardControllerState,
    RedPacketCardEvent,
    RedPacketCardProps,
    RedPacketGrabPopupState,
    RedPacketRoomI18n,
    UseRedPacketCardBizReturn,
} from './types';

const POPUP_INITIAL: RedPacketGrabPopupState = {
    visible: false, title: '', msg: '', isError: false, actionLabel: '', action: null, bindTutorial: null, hideVideo: false,
};

// ── reducer：事件驱动 ──
function reduceBiz(draft: Draft<RedPacketCardControllerState>, event: RedPacketCardEvent): void {
    switch (event.type) {
        case 'serverClaimedSynced':
            draft.localClaimed = 0;
            return;
        case 'grabRequested':
            draft.grabbing = true;
            return;
        case 'grabSettled':
            draft.grabbing = false;
            return;
        case 'popupShown':
            draft.popup = event.popup;
            if (event.rain !== undefined) draft.showRain = event.rain;
            if (event.localClaimed !== undefined) draft.localClaimed = event.localClaimed;
            if (event.claimedDelta) draft.localClaimed += event.claimedDelta;
            return;
        case 'popupDismissed':
            draft.popup = POPUP_INITIAL;
            draft.showRain = false;
            return;
    }
}

// ── hook ──

/** 解析 channel.config JSON，提取 show_guide 开关；缺失 / 解析失败默认 true */
function parseShowGuide(raw: string | null | undefined): boolean {
    if (!raw) return true;
    try {
        const cfg = JSON.parse(raw);
        if (cfg && typeof cfg === 'object' && cfg.show_guide === false) return false;
        return true;
    } catch { return true; }
}

export function useRedPacketCardBiz(props: RedPacketCardProps, room: RedPacketRoomI18n): UseRedPacketCardBizReturn {
    const { data, ts, reactions, channelId, pts, channelNs, channelConfig } = props;
    // 后台 channel.config.show_guide 控制是否弹出绑定引导视频（默认开启）
    const showGuide = parseShowGuide(channelConfig);
    const { mutate: globalMutate } = useSWRConfig();

    // 绑定引导教学媒体：默认不请求，仅当抢包返回"未绑定"错误后才触发加载
    const [needTutorial, setNeedTutorial] = useState(false);
    const tutorialMedia = useTutorialMediaConfig(channelNs, needTutorial);
    const tutorialMediaRef = useRef(tutorialMedia);
    tutorialMediaRef.current = tutorialMedia;

    const [biz, dispatch] = useImmerReducer(reduceBiz, {
        localClaimed: 0, grabbing: false, showRain: false, popup: POPUP_INITIAL,
    } satisfies RedPacketCardControllerState);

    const dispatchRef = useRef(dispatch);
    dispatchRef.current = dispatch;
    const prevServerClaimed = useRef(data.claimed_count);
    const viewedRedIdRef = useRef<number | null>(null);

    // 把可变值存入 ref，让 handleGrab 的依赖最小化
    const dataRef = useRef(data);
    dataRef.current = data;
    const roomRef = useRef(room);
    roomRef.current = room;
    const channelNsRef = useRef(channelNs);
    channelNsRef.current = channelNs;
    const showGuideRef = useRef(showGuide);
    showGuideRef.current = showGuide;
    const grabbingRef = useRef(false);

    // 曝光埋点
    useEffect(() => {
        if (viewedRedIdRef.current === data.red_id) return;
        viewedRedIdRef.current = data.red_id;
        logEvent(AnalyticsEvents.RED_PACKET_VIEW, { red_id: data.red_id });
    }, [data.red_id]);

    // 服务端 claimed_count 变化时清零本地叠加
    useEffect(() => {
        if (data.claimed_count !== prevServerClaimed.current) {
            dispatch({ type: 'serverClaimedSynced' });
            prevServerClaimed.current = data.claimed_count;
        }
    }, [data.claimed_count, dispatch]);

    const effectiveClaimed = Math.min(data.claimed_count + biz.localClaimed, data.total_count);
    const isLive = data.status === 0 && effectiveClaimed < data.total_count;
    const remaining = data.total_count - effectiveClaimed;

    // rank 直接从 data.rank 读取（DB-first：WS 推送 → DB → props.data.rank）
    const rank = data.rank ?? [];

    const dismissPopup = useCallback(() => dispatch({ type: 'popupDismissed' }), [dispatch]);

    // 抢包核心：通过 ref 读取可变状态，依赖数组只有 dispatch + globalMutate（都是稳定引用）
    const handleGrab = useCallback(async (count: number) => {
        if (grabbingRef.current) return;
        grabbingRef.current = true;
        const d = dataRef.current;
        const r = roomRef.current;
        const ns = channelNsRef.current ?? 0;

        dispatch({ type: 'grabRequested' });
        hapticMedium();
        try {
            const result = await grabRedPacket(d.red_id, count, ns);
            const totalAmount = result.amounts.reduce((sum, v) => sum + v, 0);
            const serverClaimed = Math.min(d.total_count, Math.max(0, d.total_count - result.remain));
            const localClaimed = Math.max(0, serverClaimed - d.claimed_count);
            logEvent(AnalyticsEvents.RED_PACKET_GRAB, {
                red_id: d.red_id,
                count: result.total,
                amount: totalAmount,
            });
            hapticSuccess();
            void playOneShotSound(AUDIO_STATIC_COIN);
            if (ns) void globalMutate([SWR_RED_PACKET_QUOTA, ns] as const);
            void globalMutate(SWR_WALLET_INFO);

            const msg = result.total === 1
                ? `${r.popupAmount} ${result.amounts[0].toLocaleString()}`
                : [
                    r.popupGotCount.replace('{count}', String(result.total)),
                    `${r.popupAmount} ${result.amounts.map(a => a.toLocaleString()).join(', ')}`,
                    `${r.popupTotal} ${totalAmount.toLocaleString()}`,
                ].join('\n\n');

            dispatch({
                type: 'popupShown',
                popup: { ...POPUP_INITIAL, visible: true, title: r.popupSuccess, msg },
                rain: true,
                localClaimed,
            });
        } catch (err: any) {
            if (err instanceof ApiError && err.code === RED_PACKET_API_ERR_ACCOUNT_NOT_BOUND) {
                // 触发教程媒体加载（首次调用后 SWR 会缓存，后续即时可用）
                setNeedTutorial(true);
                const r = roomRef.current;
                const tm = tutorialMediaRef.current;
                const pages: RedPacketBindTutorialPage[] = [
                    { kind: parseMediaKind(tm.video), mediaUrl: tm.video, body: r.popupBindTutorialPage1 },
                    { kind: 'image', mediaUrl: tm.pic, body: r.popupBindTutorialPage2 },
                ];
                dispatch({
                    type: 'popupShown',
                    popup: {
                        ...POPUP_INITIAL, visible: true, isError: true,
                        title: r.popupBindTutorialTitle,
                        msg: r.popupBindTutorialPage1,
                        bindTutorial: pages,
                        hideVideo: !showGuideRef.current,
                    },
                });
                return;
            }
            if (err instanceof ApiError && err.code === RED_PACKET_API_ERR_NO_QUOTA) {
                const r = roomRef.current;
                const errNs = err.data?.ns ?? channelNsRef.current ?? 0;
                dispatch({
                    type: 'popupShown',
                    popup: {
                        ...POPUP_INITIAL, visible: true, isError: true,
                        title: r.popupNoQuotaTitle, msg: r.popupNoQuotaHint,
                        actionLabel: r.popupNoQuotaAction,
                        action: () => {
                            dispatchRef.current({ type: 'popupDismissed' });
                            if (errNs) void import('@/shared/consts/navigation').then(({ openGame }) => openGame(errNs));
                        },
                    },
                });
                return;
            }
            const r = roomRef.current;
            dispatch({
                type: 'popupShown',
                popup: {
                    ...POPUP_INITIAL,
                    visible: true,
                    isError: true,
                    title: r.popupFail,
                    msg: err.message || r.popupFailMsg,
                },
            });
        } finally {
            grabbingRef.current = false;
            dispatch({ type: 'grabSettled' });
        }
    }, [dispatch, globalMutate]);

    // handleGrab 现在只依赖 dispatch + globalMutate（都是稳定引用），几乎不重建
    const handleGrabOne = useCallback(() => { hapticLight(); void handleGrab(1); }, [handleGrab]);
    const handleGrabTen = useCallback(() => { hapticLight(); void handleGrab(10); }, [handleGrab]);

    // model：按基本类型字段依赖，避免 data 对象引用变化导致虚假重建
    const redId = data.red_id;
    const title = data.title;
    const status = data.status;
    const claimedCount = data.claimed_count;
    const totalCount = data.total_count;
    const images = data.config?.images;

    const model = useMemo(() => ({
        data, ts, reactions, channelId, pts,
        rank, isLive, remaining, grabbing: biz.grabbing, images,
    }), [redId, title, status, claimedCount, totalCount, ts, reactions, channelId, pts, rank, isLive, remaining, biz.grabbing, images]);

    const overlay = useMemo(
        () => ({ popup: biz.popup, showRain: biz.showRain, dismissPopup }),
        [biz.popup, biz.showRain, dismissPopup],
    );
    const handlers = useMemo(() => ({ handleGrabOne, handleGrabTen }), [handleGrabOne, handleGrabTen]);

    return { model, overlay, handlers };
}
