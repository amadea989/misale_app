import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/state/theme';

export const SERIF = 'Literata_400Regular';
export const SERIF_BOLD = 'Literata_600SemiBold';
export const MAX_WIDTH = 760;

/** A screen: coloured header on top, scrolling content centred and width-limited on large screens. */
export function Screen({
  title,
  subtitle,
  back,
  header,
  children,
  big,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  /** Extra content inside the coloured header. */
  header?: ReactNode;
  children: ReactNode;
  /** Large serif title (top-level tabs). */
  big?: boolean;
}) {
  const t = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ backgroundColor: t.head, paddingTop: insets.top + (back ? 6 : 18) }}>
          <View style={[styles.center, { paddingHorizontal: back ? 8 : 20, paddingBottom: 18 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {back && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Rudi"
                  onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                  style={styles.backBtn}
                  hitSlop={8}
                >
                  <Ionicons name="chevron-back" size={26} color={t.headInk} />
                </Pressable>
              )}
              <View style={{ flex: 1 }}>
                <Text
                  accessibilityRole="header"
                  style={[
                    { color: t.headInk },
                    big ? { fontFamily: SERIF_BOLD, fontSize: 28, lineHeight: 34 } : { fontSize: 19, fontWeight: '700' },
                  ]}
                >
                  {title}
                </Text>
                {subtitle ? <Text style={{ color: t.headInk, fontSize: 13, marginTop: 2, opacity: 0.92 }}>{subtitle}</Text> : null}
              </View>
            </View>
            {header ? <View style={{ paddingHorizontal: back ? 12 : 0 }}>{header}</View> : null}
          </View>
        </View>
        <View style={[styles.center, { padding: 16, gap: 12 }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const t = useAppTheme();
  const base = [styles.card, { backgroundColor: t.card, borderColor: t.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Body({ children, style, muted, bold }: { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; bold?: boolean }) {
  const t = useAppTheme();
  return <Text style={[{ color: muted ? t.muted : t.text, fontSize: 14, lineHeight: 20 }, bold && { fontWeight: '700' }, style]}>{children}</Text>;
}

export function Overline({ children, color }: { children: ReactNode; color?: string }) {
  const t = useAppTheme();
  return <Text style={{ fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: color ?? t.muted, textTransform: 'uppercase' }}>{children}</Text>;
}

export function H2({ children }: { children: ReactNode }) {
  const t = useAppTheme();
  return <Text style={{ fontSize: 16, fontWeight: '700', color: t.text }}>{children}</Text>;
}

export function Button({ title, onPress, secondary, style }: { title: string; onPress: () => void; secondary?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary ? { backgroundColor: t.card, borderWidth: 1, borderColor: t.border } : { backgroundColor: t.accent },
        pressed && { opacity: 0.75 },
        style,
      ]}
    >
      <Text style={{ color: secondary ? t.text : t.onAccent, fontWeight: '700', fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

/** A tappable list row: title on the left, meta and a chevron on the right. */
export function Row({ title, meta, onPress, last, highlight }: { title: string; meta?: string; onPress?: () => void; last?: boolean; highlight?: boolean }) {
  const t = useAppTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: t.border, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth },
        highlight && { backgroundColor: t.soft },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={{ flex: 1, color: t.text, fontSize: 15 }}>{title}</Text>
      {meta ? <Text style={{ color: highlight ? t.accent : t.muted, fontSize: 12, fontWeight: highlight ? '700' : '400', textAlign: 'right', maxWidth: '50%' }}>{meta}</Text> : null}
      {onPress ? <Ionicons name="chevron-forward" size={16} color={t.muted} /> : null}
    </Pressable>
  );
}

/** A rounded group of rows with an uppercase heading. */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const t = useAppTheme();
  return (
    <View style={{ gap: 6 }}>
      {title ? (
        <View style={{ paddingLeft: 4 }}>
          <Overline>{title}</Overline>
        </View>
      ) : null}
      <View style={[styles.group, { backgroundColor: t.card, borderColor: t.border }]}>{children}</View>
    </View>
  );
}

export function Chip({ label, selected, onPress, onHeader }: { label: string; selected?: boolean; onPress: () => void; onHeader?: boolean }) {
  const t = useAppTheme();
  const bg = onHeader ? (selected ? t.headInk : t.pill) : selected ? t.accent : t.card;
  const ink = onHeader ? (selected ? t.head : t.headInk) : selected ? t.onAccent : t.text;
  const border = onHeader ? t.headInk : selected ? t.accent : t.border;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { backgroundColor: bg, borderColor: border }, pressed && { opacity: 0.7 }]}
    >
      <Text style={{ color: ink, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Toggle({ label, meta, value, onChange, disabled }: { label: string; meta?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const t = useAppTheme();
  return (
    <View style={[styles.row, { borderBottomColor: t.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 15 }}>{label}</Text>
        {meta ? <Text style={{ color: t.muted, fontSize: 12 }}>{meta}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: t.accent, false: t.border }}
        thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
        {...(Platform.OS === 'web' ? ({ activeThumbColor: '#FFFFFF' } as object) : {})}
      />
    </View>
  );
}

/** Small dot in a liturgical colour, outlined so white shows on a white card. */
export function ColorDot({ color, size = 12 }: { color: string; size?: number }) {
  const t = useAppTheme();
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: 1, borderColor: t.dark ? '#666' : '#A9A396' }} />;
}

/** Dashed note for content that is still waiting on licences or official texts. */
export function Placeholder({ children }: { children: ReactNode }) {
  const t = useAppTheme();
  return (
    <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: t.dark ? '#555' : '#B9B3A6', backgroundColor: t.dark ? '#1A1A1A' : '#F6F4EE', borderRadius: 10, padding: 12 }}>
      <Text style={{ color: t.muted, fontSize: 13, lineHeight: 19 }}>{children}</Text>
    </View>
  );
}

export type IconName = ComponentProps<typeof Ionicons>['name'];
export { Ionicons };

const styles = StyleSheet.create({
  center: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: 16, padding: 16 },
  group: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  button: { minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
