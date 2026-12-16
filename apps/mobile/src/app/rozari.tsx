import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { PrayerText } from '@/components/PrayerView';
import { Body, Button, Card, Chip, Placeholder, Screen, SERIF_BOLD } from '@/components/ui';
import { getPrayer, getRosarySet, ROSARY_SETS } from '@/lib/content';
import { rosarySequence, type RosaryBeadStep } from '@/lib/rosary';
import { useAppTheme } from '@/state/theme';

export default function RosaryScreen() {
  const t = useAppTheme();
  const params = useLocalSearchParams<{ set?: string }>();
  const [code, setCode] = useState(getRosarySet(String(params.set))?.code ?? 'joyful');
  const set = getRosarySet(code)!;
  const seq = useMemo(() => rosarySequence(set), [set]);
  const [i, setI] = useState(0);
  const done = i >= seq.length;
  const step = seq[Math.min(i, seq.length - 1)];

  const go = (n: number) => {
    const next = Math.max(0, Math.min(seq.length, n));
    if (next !== i && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    setI(next);
  };
  const pick = (c: typeof code) => {
    setCode(c);
    setI(0);
  };
  const jumpToDecade = (d: number) => go(seq.findIndex((s) => s.announce && s.decade === d));

  return (
    <Screen
      title="Rozari Takatifu"
      back
      subtitle={set.title}
      header={
        <View style={{ height: 6, borderRadius: 3, backgroundColor: t.pill, marginTop: 12 }}>
          <View style={{ height: 6, borderRadius: 3, width: `${(i / seq.length) * 100}%`, backgroundColor: t.headInk }} />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {ROSARY_SETS.map((s) => (
          <Chip key={s.code} label={s.title.replace('Matendo ya ', '')} selected={s.code === code} onPress={() => pick(s.code)} />
        ))}
      </View>

      <Card style={{ alignItems: 'center', gap: 10 }}>
        {done ? (
          <>
            <Text style={{ fontFamily: SERIF_BOLD, fontSize: 22, color: t.accent, textAlign: 'center' }}>Rozari imekamilika</Text>
            <Body muted style={{ textAlign: 'center' }}>
              Asante kwa kusali pamoja na Bikira Maria.
            </Body>
            <Button title="Anza tena" onPress={() => go(0)} style={{ alignSelf: 'stretch' }} />
          </>
        ) : (
          <>
            <Text style={{ fontSize: 12, fontWeight: '700', color: t.accent, letterSpacing: 0.6 }}>
              {step.decade ? `FUMBO LA ${step.decade} KATI YA 5` : i < seq.length / 2 ? 'MWANZO' : 'MWISHO'}
            </Text>
            {step.mystery ? (
              <Text style={{ fontFamily: SERIF_BOLD, fontSize: 21, lineHeight: 28, color: t.text, textAlign: 'center' }}>{step.mystery.title}</Text>
            ) : null}
            {step.announce && step.mystery ? (
              <Body muted style={{ textAlign: 'center' }}>
                Tunda la fumbo: {step.mystery.fruit} · {formatRef(step.mystery.ref)}
              </Body>
            ) : null}
            <Beads seq={seq} i={i} />
            <Body bold style={{ fontSize: 16 }}>
              {step.announce ? 'Tangaza fumbo' : step.title}
              {step.count ? `  ${step.count} / ${step.of}` : ''}
            </Body>
            {step.intention ? <Body muted style={{ textAlign: 'center' }}>{step.intention}</Body> : null}
          </>
        )}
        <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 6 }}>
          <Button title="‹ Nyuma" secondary onPress={() => go(i - 1)} style={{ flex: 1 }} />
          {!done ? <Button title={step.optional ? 'Ruka / Endelea ›' : 'Endelea ›'} onPress={() => go(i + 1)} style={{ flex: 2 }} /> : null}
        </View>
      </Card>

      {!done && step.prayerId ? <StepPrayer step={step} /> : null}

      <Card style={{ padding: 6 }}>
        {set.mysteries.map((m) => {
          const active = step.decade === m.position && !done;
          return (
            <Pressable
              key={m.position}
              accessibilityRole="button"
              onPress={() => jumpToDecade(m.position)}
              style={{ flexDirection: 'row', gap: 10, padding: 10, borderRadius: 10, backgroundColor: active ? t.soft : 'transparent' }}
            >
              <Text style={{ width: 18, color: t.muted }}>{m.position}</Text>
              <Text style={{ flex: 1, color: t.text, fontWeight: active ? '700' : '400' }}>{m.title}</Text>
            </Pressable>
          );
        })}
      </Card>
      <Placeholder>Maneno ya matendo ya Rozari yanasubiri kuthibitishwa na kitabu cha sala cha TEC.</Placeholder>
    </Screen>
  );
}

/** The beads around the current step: the decade's large bead and ten small ones, or the introduction's beads. */
function Beads({ seq, i }: { seq: RosaryBeadStep[]; i: number }) {
  const t = useAppTheme();
  const cur = seq[i];
  if (cur.decade === undefined && i >= seq.length / 2) return null;
  const group = seq.filter((s) => s.bead && s.decade === cur.decade && (cur.decade !== undefined || s.index < seq.length / 2));
  if (!group.length) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {group.map((b) => {
        const size = b.bead === 'small' ? 18 : 24;
        const filled = b.index <= i;
        return (
          <View
            key={b.index}
            style={{
              width: size,
              height: size,
              borderRadius: b.bead === 'crucifix' ? 4 : size / 2,
              borderWidth: 2,
              borderColor: b.index === i ? t.text : t.accent,
              backgroundColor: filled ? t.accent : 'transparent',
            }}
          />
        );
      })}
    </View>
  );
}

function StepPrayer({ step }: { step: RosaryBeadStep }) {
  const p = getPrayer(step.prayerId!);
  if (!p) return null;
  if (p.category === 'litany') {
    return (
      <Card>
        <Body>Litania ya Bikira Maria (si lazima).</Body>
        <Button title="Fungua litania" secondary onPress={() => router.push(`/sala/${p.id}`)} style={{ marginTop: 10 }} />
      </Card>
    );
  }
  return (
    <Card>
      <PrayerText prayer={p} />
    </Card>
  );
}

const BOOKS: Record<string, string> = { Luke: 'Lk', Matt: 'Mt', Mark: 'Mk', John: 'Yn', Acts: 'Mdo', Rev: 'Ufu' };
function formatRef(ref: string): string {
  const [book, ch, vv] = ref.split('.');
  return `${BOOKS[book] ?? book} ${ch}${vv ? `:${vv}` : ''}`;
}
