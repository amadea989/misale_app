import { Text, View } from 'react-native';
import { VERIFICATION_LABEL, type Prayer } from '@/lib/content';
import { useAppTheme } from '@/state/theme';
import { SERIF, SERIF_BOLD } from './ui';

const ROLE_MARK = { leader: 'K.', response: 'W.', all: '', rubric: '' } as const;

/** The text of a prayer: plain body, or leader (K.) / response (W.) lines, rubrics in italics. */
export function PrayerText({ prayer, showTitle }: { prayer: Prayer; showTitle?: boolean }) {
  const t = useAppTheme();
  const size = t.readingSize;
  const text = { fontFamily: SERIF, fontSize: size, lineHeight: Math.round(size * 1.6), color: t.text };
  return (
    <View style={{ gap: 8 }}>
      {showTitle ? <Text style={{ fontFamily: SERIF_BOLD, fontSize: size + 2, color: t.accent }}>{prayer.title}</Text> : null}
      {prayer.subtitle ? <Text style={{ color: t.muted, fontSize: 13 }}>{prayer.subtitle}</Text> : null}
      {prayer.body ? <Text style={text}>{prayer.body}</Text> : null}
      {(prayer.lines ?? []).map((l, i) =>
        l.role === 'rubric' ? (
          <Text key={i} style={[text, { fontStyle: 'italic', color: t.muted, fontSize: size - 2 }]}>
            {l.text}
          </Text>
        ) : (
          <Text key={i} style={text}>
            {ROLE_MARK[l.role] ? <Text style={{ fontWeight: '700', color: t.accent }}>{ROLE_MARK[l.role]} </Text> : null}
            <Text style={l.role === 'response' ? { fontWeight: '600' } : undefined}>{l.text}</Text>
          </Text>
        ),
      )}
    </View>
  );
}

export function VerificationNote({ prayer }: { prayer: Pick<Prayer, 'verification'> }) {
  const t = useAppTheme();
  if (prayer.verification === 'official') return null;
  return <Text style={{ fontSize: 12, color: t.muted, marginTop: 4 }}>{VERIFICATION_LABEL[prayer.verification]}</Text>;
}
