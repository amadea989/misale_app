import { useState } from 'react';
import { View } from 'react-native';
import { Body, Card, Chip, H2, Placeholder, Screen } from '@/components/ui';

const OT = ['Mwanzo', 'Kutoka', 'Walawi', 'Hesabu', 'Kumbukumbu la Torati', 'Yoshua', 'Waamuzi', 'Ruthu', 'Samweli I', 'Samweli II', 'Wafalme I', 'Wafalme II', 'Mambo ya Nyakati I', 'Mambo ya Nyakati II', 'Ezra', 'Nehemia', 'Tobiti', 'Yudithi', 'Esta', 'Wamakabayo I', 'Wamakabayo II', 'Ayubu', 'Zaburi', 'Methali', 'Mhubiri', 'Wimbo Ulio Bora', 'Hekima', 'Yoshua bin Sira', 'Isaya', 'Yeremia', 'Maombolezo', 'Baruku', 'Ezekieli', 'Danieli', 'Hosea', 'Yoeli', 'Amosi', 'Obadia', 'Yona', 'Mika', 'Nahumu', 'Habakuki', 'Sefania', 'Hagai', 'Zakaria', 'Malaki'];
const NT = ['Mathayo', 'Marko', 'Luka', 'Yohane', 'Matendo ya Mitume', 'Warumi', 'Wakorintho I', 'Wakorintho II', 'Wagalatia', 'Waefeso', 'Wafilipi', 'Wakolosai', 'Wathesalonike I', 'Wathesalonike II', 'Timotheo I', 'Timotheo II', 'Tito', 'Filemoni', 'Waebrania', 'Yakobo', 'Petro I', 'Petro II', 'Yohane I', 'Yohane II', 'Yohane III', 'Yuda', 'Ufunuo'];

export default function BibleScreen() {
  const [tes, setTes] = useState<'ot' | 'nt'>('nt');
  const books = tes === 'ot' ? OT : NT;
  return (
    <Screen title="Biblia Takatifu" big subtitle="Agano la Kale na Agano Jipya">
      <Placeholder>
        Maandishi ya Biblia yanasubiri leseni na faili kutoka TEC (Biblia Takatifu). Yakishapatikana, yataonekana hapa na yatafanya kazi bila mtandao. Majina ya vitabu hapa chini ni ya muda, yatafuata Biblia ya TEC.
      </Placeholder>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={`Agano la Kale (${OT.length})`} selected={tes === 'ot'} onPress={() => setTes('ot')} />
        <Chip label={`Agano Jipya (${NT.length})`} selected={tes === 'nt'} onPress={() => setTes('nt')} />
      </View>
      <Card>
        <H2>Vitabu</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {books.map((b) => (
            <View key={b} style={{ paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E7E4DC', opacity: 0.6 }}>
              <Body style={{ fontSize: 13 }}>{b}</Body>
            </View>
          ))}
        </View>
      </Card>
    </Screen>
  );
}
