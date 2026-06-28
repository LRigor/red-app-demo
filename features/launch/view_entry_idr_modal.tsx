/**
 * Startup reward modal.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FORTUNE, FORTUNE_GRAD } from '@/features/activity/fortune_theme';
import { formatWalletAmountWithUnit } from '@/features/wallet/consts';
import { useLanguage } from '@/shared/hooks/use_language';
import { shadow, textShadow } from '@/shared/utility/xstyle/shadow';

interface Props {
  amount: number;
  onCta: () => void;
  onDismiss: () => void;
}

export default function ViewEntryIdrModal({ amount, onCta, onDismiss }: Props) {
  const { t } = useLanguage();
  const p = t.entryIdrPopup;
  const amountText = formatWalletAmountWithUnit(amount);

    return (
        <View style={styles.host} pointerEvents="box-none">
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFillObject} onPress={onDismiss} />
            </View>

            <View style={styles.sunburstOuter} pointerEvents="none" />
            <View style={styles.sunburstInner} pointerEvents="none" />

            <View style={styles.cardOuter}>
                <LinearGradient
                    colors={FORTUNE_GRAD.glory as unknown as readonly [string, string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card}
                >
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{p.badge}</Text>
                    </View>
                    <Text style={styles.title}>{amountText}</Text>
                    <Text style={styles.subtitle}>{p.subtitle}</Text>

                    <Pressable onPress={onCta} style={styles.ctaWrap}>
                        <LinearGradient
                            colors={FORTUNE_GRAD.gold as unknown as readonly [string, string, string]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.ctaBtn}
                        >
                            <Text style={styles.ctaText}>{p.cta}</Text>
                        </LinearGradient>
                    </Pressable>
                    <Pressable onPress={onDismiss} style={styles.ctaSecondary}>
                        <Text style={styles.ctaSecondaryText}>{p.dismiss}</Text>
                    </Pressable>
                </LinearGradient>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 995,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 4, 14, 0.78)',
  },
  sunburstOuter: {
    position: 'absolute',
    width: 520,
    height: 520,
    borderRadius: 260,
    backgroundColor: FORTUNE.goldGlow,
    opacity: 0.18,
  },
  sunburstInner: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: FORTUNE.goldGlow,
    opacity: 0.32,
  },
  cardOuter: {
    width: '82%',
    maxWidth: 380,
    borderRadius: 22,
    padding: 1.5,
    backgroundColor: FORTUNE.edgeStrong,
    ...shadow({ color: FORTUNE.gold, offsetX: 0, offsetY: 0, opacity: 0.7, radius: 24 }),
    elevation: 18,
  },
  card: {
    borderRadius: 20.5,
    alignItems: 'center',
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 22,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255, 246, 220, 0.6)',
  },
  badgeText: {
    color: '#FFF6DC',
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: '900',
  },
  title: {
    color: '#FFF6DC',
    fontSize: 40,
    fontWeight: '900',
    marginTop: 14,
    letterSpacing: -1,
    ...textShadow({ color: 'rgba(0,0,0,0.45)', offsetX: 0, offsetY: 2, radius: 4 }),
  },
  subtitle: {
    color: 'rgba(255, 246, 220, 0.85)',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 20,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  ctaWrap: {
    width: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  ctaBtn: {
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 999,
  },
  ctaText: {
    color: FORTUNE.redInk,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
  },
  ctaSecondary: {
    marginTop: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  ctaSecondaryText: {
    color: '#FFF6DC',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    opacity: 0.85,
  },
});
