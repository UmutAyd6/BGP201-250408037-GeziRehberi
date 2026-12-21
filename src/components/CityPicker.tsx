import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import geoData from '../../assets/turkiye-iller.json';
import { authStyles as s } from './authStyles';

const cities = [...new Set(geoData.features.map((feature) => feature.properties.il_adi))]
  .sort((a, b) => a.localeCompare(b, 'tr'));

export default function CityPicker({ value, onChange }: { value: string; onChange: (city: string) => void }) {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const results = useMemo(() => cities.filter((city) => city.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))), [query]);
  return <>
    <Pressable style={s.input} onPress={() => setVisible(true)} accessibilityRole="button">
      <Text style={[s.cityValue, !value && s.placeholder]}>{value || 'Şehir seç'}</Text><Text style={s.chevron}>⌄</Text>
    </Pressable>
    <Modal visible={visible} animationType="slide" onRequestClose={() => setVisible(false)}>
      <View style={s.cityModal}>
        <View style={s.cityModalHeader}><Text style={s.formTitle}>Şehir seç</Text><Pressable onPress={() => setVisible(false)}><Text style={s.close}>Kapat</Text></Pressable></View>
        <TextInput style={s.input} placeholder="Şehir ara" value={query} onChangeText={setQuery} />
        <FlatList data={results} keyExtractor={(item) => item} keyboardShouldPersistTaps="handled" renderItem={({ item }) =>
          <Pressable style={s.cityRow} onPress={() => { onChange(item); setVisible(false); setQuery(''); }}><Text style={s.cityRowText}>{item}</Text></Pressable>
        } />
      </View>
    </Modal>
  </>;
}
