import { THEME } from '@misale/liturgical-calendar';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Body, Card, Chip, ColorDot, H2, Ionicons, Overline, Screen, SERIF_BOLD } from '@/components/ui';
import { DIOCESES, dioceseEvents, dioceseInfo, monthGrid } from '@/lib/calendarView';
import { saintOfDay } from '@/lib/offices';
import { COLORS, longDate, monthTitle, RANKS, SEASONS, shortDate, WEEKDAYS_SHORT } from '@/lib/sw';
import { useSettings } from '@/state/settings';
import { useAppTheme } from '@/state/theme';
import { useToday } from '@/state/today';

export default function CalendarScreen() {
  const t = useAppTheme();
  const { settings, update } = useSettings();
  const { date: today } = useToday();
  const [ym, setYm] = useState({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) });
  const [selected, setSelected] = useState(today);
  const diocese = settings.diocese;
  const rows = useMemo(() => monthGrid(ym.year, ym.month, diocese), [ym, diocese]);
  const events = useMemo(() => dioceseEvents(diocese, ym.year), [diocese, ym.year]);
  const sel = rows.flat().find((c) => c?.date === selected) ?? null;

  const shift = (delta: number) => {
    const m = ym.month + delta;
    setYm({ year: ym.year + Math.floor((m - 1) / 12), month: ((((m - 1) % 12) + 12) % 12) + 1 });
  };

  return (
    <Screen
      title="Kalenda"
      big
      subtitle="Kalenda ya liturujia: Kanisa lote, Tanzania na Jimbo"
      header={
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          {DIOCESES.map((d) => (
            <Chip key={d.slug} label={d.short} onHeader selected={d.slug === diocese} onPress={() => update((s) => ({ ...s, diocese: d.slug }))} />
          ))}
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mwezi uliopita" onPress={() => shift(-1)} style={{ padding: 10 }}>
          <Ionicons name="chevron-back" size={22} color={t.muted} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Rudi leo" onPress={() => { setYm({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) }); setSelected(today); }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: t.text }}>{monthTitle(ym.year, ym.month)}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mwezi ujao" onPress={() => shift(1)} style={{ padding: 10 }}>
          <Ionicons name="chevron-forward" size={22} color={t.muted} />
        </Pressable>
      </View>

      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {WEEKDAYS_SHORT.map((w) => (
            <Text key={w} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600', color: t.muted }}>
              {w}
            </Text>
          ))}
        </View>
        {rows.map((row, ri) => (
          <View key={ri} style={{ flexDirection: 'row', gap: 4 }}>
            {row.map((c, ci) =>
              c ? (
                <Pressable
                  key={c.date}
                  accessibilityRole="button"
                  accessibilityLabel={`${longDate(c.date)}: ${c.liturgical.celebration.name.sw}`}
                  accessibilityState={{ selected: c.date === selected }}
                  onPress={() => setSelected(c.date)}
                  style={{
                    flex: 1,
                    height: 50,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    backgroundColor: c.date === selected ? t.soft : t.card,
                    borderWidth: c.date === today ? 2 : 1,
                    borderColor: c.date === selected || c.date === today ? t.accent : t.border,
                  }}
                >
                  <Text style={{ fontSize: 14, color: t.text, fontWeight: c.major ? '800' : '400' }}>{c.day}</Text>
                  <View style={{ flexDirection: 'row', gap: 3 }}>
                    <ColorDot color={THEME.light[c.color].swatch} size={8} />
                    {c.diocesan ? <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: t.accent }} /> : null}
                  </View>
                </Pressable>
              ) : (
                <View key={`b${ci}`} style={{ flex: 1 }} />
              ),
            )}
          </View>
        ))}
      </View>

      {sel ? (
        <Card>
          <Overline>{longDate(sel.date)}</Overline>
          <Text style={{ fontFamily: SERIF_BOLD, fontSize: 19, color: t.text, marginTop: 4 }}>{sel.liturgical.celebration.name.sw}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <ColorDot color={THEME.light[sel.color].swatch} />
            <Body muted>
              {RANKS[sel.liturgical.celebration.rank]} · {SEASONS[sel.liturgical.season]} · {COLORS[sel.color]}
            </Body>
          </View>
          {sel.liturgical.celebration.transferredFrom ? (
            <Body muted style={{ marginTop: 6 }}>Imehamishwa kutoka {shortDate(sel.liturgical.celebration.transferredFrom)}.</Body>
          ) : null}
          {sel.liturgical.optionalMemorials.filter((m) => m.id !== 'saturday-mary').length ? (
            <Body style={{ marginTop: 6 }}>
              Kumbukumbu ya hiari: {sel.liturgical.optionalMemorials.filter((m) => m.id !== 'saturday-mary').map((m) => m.name.sw).join(' · ')}
            </Body>
          ) : null}
          {sel.liturgical.commemorations.length ? (
            <Body style={{ marginTop: 6 }}>Ukumbusho: {sel.liturgical.commemorations.map((m) => m.name.sw).join(' · ')}</Body>
          ) : null}
          {sel.liturgical.celebration.confirmed === false ? <Body muted style={{ marginTop: 6 }}>Bado halijathibitishwa na jimbo.</Body> : null}
          {(() => {
            const saint = saintOfDay(sel.liturgical);
            return saint ? (
              <Pressable accessibilityRole="button" onPress={() => router.push(`/mtakatifu/${saint.celebrationId}`)} style={{ marginTop: 10 }}>
                <Text style={{ color: t.accent, fontWeight: '700' }}>Historia ya {saint.name} ›</Text>
              </Pressable>
            ) : null;
          })()}
        </Card>
      ) : null}

      <Card>
        <H2>Maadhimisho ya {dioceseInfo(diocese).name}</H2>
        <View style={{ marginTop: 8, gap: 10 }}>
          {events.map((e) => (
            <View key={e.id} style={{ flexDirection: 'row', gap: 12 }}>
              <Text style={{ width: 64, color: t.accent, fontWeight: '700', fontSize: 13 }}>{e.date ? shortDate(e.date) : 'Tarehe?'}</Text>
              <View style={{ flex: 1 }}>
                <Body>{e.name}</Body>
                <Body muted style={{ fontSize: 12 }}>
                  {e.rankLabel}
                  {e.onlyIn === 'cathedral' ? ' · Kanisa Kuu tu' : ''}
                  {e.confirmed ? '' : ' · inasubiri kuthibitishwa na jimbo'}
                </Body>
              </View>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
