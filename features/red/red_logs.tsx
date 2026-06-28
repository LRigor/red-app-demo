import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Material Design 图标
import { PressableFeedback, Skeleton, Spinner } from 'heroui-native'; // HeroUI 组件
import { FlashList } from '@shopify/flash-list'; // 高性能列表，回收复用替代 FlatList 虚拟化
import React, { useCallback, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts'; // 柱状图组件
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // 安全区距离
import { useImmer } from 'use-immer'; // 不可变状态管理

import { CURRENCY_UNIT } from '@/shared/consts/currency'; // 金额单位 IDR
import { useLanguage } from '@/shared/hooks/use_language'; // 国际化
import { useTheme } from '@/shared/hooks/use_theme'; // 主题色

import type { RedLogsState, RedPacketLog, RedPacketSummary } from '@/shared/types/backpack';

/** 格式化金额：整数不带小数点，小数保留两位 */
function formatAmount(n: number): string {
    if (Number.isInteger(n)) return String(n);
    return n.toFixed(2);
}

import { fmtDate, fmtDatetime } from '@/shared/utility/xtime/format';

/** 格式化 Y 轴标签：大数缩写为 k */
function formatYLabel(val: number): string {
    if (val >= 10000) return `${(val / 1000).toFixed(0)}k`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return String(Math.round(val));
}

// ─── 子组件：统计概览卡片 ───

function SummaryCard({ summary, total, bt }: {
    summary: RedPacketSummary; total: number; bt: any;
}) {
    return (
        <View className="mx-4 mb-3.5 rounded-2xl p-5 bg-card">
            <View className="flex-row justify-around">
                <View className="items-center">
                    <Text className="text-[28px] font-extrabold text-primary">{summary.totalCount}</Text>
                    <Text className="text-xs leading-4 mt-1 text-muted">{bt.redTotalCount}</Text>
                </View>
                <View className="w-px bg-border" />
                <View className="items-center">
                    <Text className="text-[28px] font-extrabold text-primary">
                        {formatAmount(summary.totalAmount)} {CURRENCY_UNIT}
                    </Text>
                    <Text className="text-xs leading-4 mt-1 text-muted">{bt.redTotalAmount}</Text>
                </View>
            </View>
            {total > 0 && (
                <Text className="text-[11px] leading-4 text-center mt-3 text-muted">{bt.recent7days} {total} {bt.records}</Text>
            )}
        </View>
    );
}

// ─── 子组件：柱状图视图 ───

function ChartView({ data, colors: c, hasMore, onLoadMore, loadingMore }: {
    data: RedPacketLog[]; colors: any; hasMore: boolean; onLoadMore: () => void; loadingMore: boolean;
}) {
    const { t } = useLanguage();
    const bt = t.backpack;
    const [selected, setSelected] = useImmer<number | null>(null);
    const scrollRef = React.useRef<ScrollView>(null);
    const didInitScroll = React.useRef(false);
    const prevContentW = React.useRef(0);

    const reversed = useMemo(() => data.length < 2 ? [] : [...data].reverse(), [data]);

    const chartItems = useMemo(() => {
        if (reversed.length === 0) return null;
        const step = Math.max(1, Math.floor(reversed.length / 4));
        return reversed.map((d, i) => {
            const isLast = i === reversed.length - 1;
            const showLabel = i === 0 || isLast || (i % step === 0);
            return {
                value: d.amount,
                frontColor: c.primary,
                label: showLabel ? fmtDate(d.createdAt) : '',
                labelWidth: 36,
                labelTextStyle: { color: c.textSecondary, fontSize: 8 },
            };
        });
    }, [reversed, c.textSecondary]);

    const maxVal = useMemo(() => Math.max(...reversed.map(d => d.amount), 1), [reversed]);
    const yLabels = useMemo(() => {
        const section = maxVal / 3;
        return [formatYLabel(maxVal), formatYLabel(section * 2), formatYLabel(section), '0'];
    }, [maxVal]);

    const handleContentSizeChange = useCallback((w: number) => {
        if (!didInitScroll.current) {
            scrollRef.current?.scrollToEnd({ animated: false });
            didInitScroll.current = true;
        } else if (w > prevContentW.current) {
            const added = w - prevContentW.current;
            scrollRef.current?.scrollTo({ x: added, animated: false });
        }
        prevContentW.current = w;
    }, []);

    if (!chartItems) return null;

    const barW = 10;
    const spacing = 6;
    const chartContentW = chartItems.length * (barW + spacing) + 40;
    const selectedItem = selected !== null ? reversed[selected] : null;

    const handleScroll = useCallback((e: any) => {
        const x = e?.nativeEvent?.contentOffset?.x ?? 0;
        if (hasMore && !loadingMore && x <= 10) {
            onLoadMore();
        }
    }, [hasMore, loadingMore, onLoadMore]);

    return (
        <View className="mx-4 rounded-2xl pb-1 overflow-hidden bg-card">
            <View className="h-9 flex-row items-center justify-center px-3">
                {loadingMore ? (
                    <View className="flex-row items-center">
                        <Spinner size="sm" color={c.primary} style={{ marginRight: 6 }} />
                        <Text className="text-[11px] text-muted">{bt.chartLoading}</Text>
                    </View>
                ) : selectedItem ? (
                    <>
                        <Text className="text-[11px] text-muted" numberOfLines={1}>{selectedItem.channelName || `#${selectedItem.rid}`}</Text>
                        <View className="w-px h-3 mx-2 bg-border" />
                        <Text className="text-[15px] font-extrabold text-primary">
                            +{formatAmount(selectedItem.amount)} {CURRENCY_UNIT}
                        </Text>
                        <View className="w-px h-3 mx-2 bg-border" />
                        <Text className="text-[11px] text-muted">{fmtDatetime(selectedItem.createdAt)}</Text>
                    </>
                ) : (
                    <Text className="text-[11px] text-muted">← {bt.chartHint}</Text>
                )}
            </View>
            <View className="flex-row h-[150px]">
                <View className="w-9 justify-between items-end pr-1 pb-[26px] pt-0.5">
                    {yLabels.map((label, i) => (
                        <Text key={i} className="text-[9px] text-muted">{label}</Text>
                    ))}
                </View>
                {/* 柱状图（横向滚动） */}
                <ScrollView
                    ref={scrollRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    onScroll={handleScroll}
                    scrollEventThrottle={100}
                    onContentSizeChange={handleContentSizeChange}
                    className="flex-1">
                    <BarChart
                        data={chartItems}
                        height={120}
                        width={chartContentW}
                        barWidth={barW}
                        spacing={spacing}
                        initialSpacing={8}
                        endSpacing={8}
                        barBorderTopLeftRadius={3}
                        barBorderTopRightRadius={3}
                        noOfSections={3}
                        yAxisThickness={0}
                        xAxisThickness={0.5}
                        xAxisColor={c.border}
                        xAxisLabelTextStyle={{ color: c.textSecondary, fontSize: 9 }}
                        hideYAxisText
                        hideRules
                        isAnimated={false}
                        disableScroll
                        onPress={(_item: any, index: number) => setSelected(index)}
                    />
                </ScrollView>
            </View>
        </View>
    );
}

// ─── 子组件：礼包记录单项 ───

function LogItem({ item }: { item: RedPacketLog }) {
    return (
        <View className="mx-4 mb-2.5 rounded-[14px] p-3.5 bg-card">
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                    <View className="w-9 h-9 rounded-[10px] items-center justify-center mr-3 bg-[#EF444415]">
                        <Text className="text-lg">🧧</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-sm leading-5 font-semibold text-foreground" numberOfLines={1}>{item.channelName || `#${item.rid}`}</Text>
                        <Text className="text-[11px] leading-4 mt-0.5 text-muted">{fmtDatetime(item.createdAt)}</Text>
                    </View>
                </View>
                <View className="rounded-lg px-2.5 py-1 bg-primary/10">
                    <Text className="text-base font-extrabold text-primary">
                        +{formatAmount(item.amount)} {CURRENCY_UNIT}
                    </Text>
                </View>
            </View>
        </View>
    );
}

// ─── 主 Skin 组件 ───

export default function RedLogsSkinDefault({ summary, logs, total, loading, loadingMore, viewMode, setViewMode, handleLoadMore, handleBackPress, handleRefresh }: RedLogsState) {
    const insets = useSafeAreaInsets();
    const { t } = useLanguage();
    const { colors } = useTheme();
    const bt = t.backpack;

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row items-center px-4 pb-3" style={{ paddingTop: insets.top + 8 }}>
                <PressableFeedback onPress={handleBackPress} className="w-9 h-9 rounded-full items-center justify-center bg-card">
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.text} />
                </PressableFeedback>
                <Text className="text-base leading-6 flex-1 font-bold text-center text-primary">{bt.redPacketTitle}</Text>
                <View className="w-9" />
            </View>

            <View className="flex-row items-center justify-end px-4 pb-2 gap-2">
                <View className="flex-row rounded-full p-[3px] bg-card">
                    <PressableFeedback
                        onPress={() => setViewMode('chart')}
                        className={`w-[30px] h-[30px] rounded-full items-center justify-center ${viewMode === 'chart' ? 'bg-primary/15' : 'bg-transparent'}`}>
                        <MaterialCommunityIcons name="chart-bar" size={16} color={viewMode === 'chart' ? colors.primary : colors.textSecondary} />
                    </PressableFeedback>
                    <PressableFeedback
                        onPress={() => setViewMode('list')}
                        className={`w-[30px] h-[30px] rounded-full items-center justify-center ${viewMode === 'list' ? 'bg-primary/15' : 'bg-transparent'}`}>
                        <MaterialCommunityIcons name="format-list-bulleted" size={16} color={viewMode === 'list' ? colors.primary : colors.textSecondary} />
                    </PressableFeedback>
                </View>
                <PressableFeedback onPress={handleRefresh} className="w-9 h-9 rounded-full items-center justify-center bg-card">
                    <MaterialCommunityIcons name="refresh" size={20} color={colors.primary} />
                </PressableFeedback>
            </View>

            {loading ? (
                <View className="px-4">
                    <View className="rounded-2xl p-5 bg-card mb-3.5">
                        <View className="flex-row justify-around">
                            <View className="items-center">
                                <Skeleton isLoading className="w-16 h-8 rounded-lg" />
                                <Skeleton isLoading className="w-12 h-3 rounded-md mt-2" />
                            </View>
                            <View className="w-px bg-border" />
                            <View className="items-center">
                                <Skeleton isLoading className="w-16 h-8 rounded-lg" />
                                <Skeleton isLoading className="w-12 h-3 rounded-md mt-2" />
                            </View>
                        </View>
                    </View>
                    <View className="rounded-2xl bg-card overflow-hidden">
                        <Skeleton isLoading className="w-full h-[150px] rounded-none" />
                    </View>
                    <View className="mt-4">
                        {[0, 1, 2].map((i) => (
                            <View key={i} className="rounded-[14px] p-3.5 mb-2.5 bg-card">
                                <View className="flex-row items-center">
                                    <Skeleton isLoading className="w-9 h-9 rounded-[10px]" />
                                    <View className="flex-1 ml-3">
                                        <Skeleton isLoading className="w-24 h-4 rounded-md" />
                                        <Skeleton isLoading className="w-32 h-3 rounded-md mt-1" />
                                    </View>
                                    <Skeleton isLoading className="w-14 h-6 rounded-lg" />
                                </View>
                            </View>
                        ))}
                    </View>
                </View>
            ) : viewMode === 'chart' ? (
                /* ====== 图表视图 ====== */
                <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
                    {summary && <SummaryCard summary={summary} total={total} bt={bt} />}
                    {logs.length > 1 ? (
                        <ChartView
                            data={logs}
                            colors={colors}
                            hasMore={logs.length < total}
                            onLoadMore={handleLoadMore}
                            loadingMore={loadingMore}
                        />
                    ) : logs.length === 1 ? (
                        <View className="mx-4 rounded-2xl py-8 items-center bg-card">
                            <MaterialCommunityIcons name="chart-bar" size={40} color={colors.textSecondary} />
                            <Text className="text-sm leading-5 mt-3 text-muted">{bt.chartNeedMore}</Text>
                        </View>
                    ) : (
                        <View className="items-center justify-center pt-16">
                            <Text className="text-5xl">🧧</Text>
                            <Text className="text-sm leading-5 mt-3 text-muted">{bt.redNoLogs}</Text>
                        </View>
                    )}
                </ScrollView>
            ) : (
                /* ====== 列表视图 ====== */
                <FlashList
                    data={logs}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => <LogItem item={item} />}
                    contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    ListHeaderComponent={summary ? <SummaryCard summary={summary} total={total} bt={bt} /> : null}
                    ListEmptyComponent={
                        <View className="items-center justify-center pt-16">
                            <Text className="text-5xl">🧧</Text>
                            <Text className="text-sm leading-5 mt-3 text-muted">{bt.redNoLogs}</Text>
                        </View>
                    }
                    ListFooterComponent={loadingMore ? <Spinner size="sm" color={colors.primary} style={{ marginVertical: 12 }} /> : null}
                />
            )}
        </View>
    );
}
