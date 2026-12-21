import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ANKARA_PLACES } from '../../../App';
import { authStyles as s, palette } from '../../components/authStyles';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('tr-TR');
    if (!term) return [];
    return ANKARA_PLACES.filter((place) => [place.name, place.category, place.description, place.address].some((text) => text.toLocaleLowerCase('tr-TR').includes(term)));
  }, [query]);
  return <View style={s.page}>
    <Text style={s.pageTitle}>Ara</Text><Text style={s.pageSubtitle}>Ankara’daki gezi noktalarını bul</Text>
    <TextInput value={query} onChangeText={setQuery} style={[s.input, { borderColor: '#D9DDD5' }]} placeholder="Yer, kategori veya adres ara" placeholderTextColor={palette.muted} autoCorrect={false} returnKeyType="search" />
    <FlatList style={{ marginTop: 17 }} data={results} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled" ListEmptyComponent={<Text style={s.pageSubtitle}>{query ? 'Aramana uygun bir yer bulunamadı.' : 'Aramak için bir kelime yaz.'}</Text>} renderItem={({ item }) =>
      <Pressable style={s.placeCard} onPress={() => router.push({ pathname: '/(tabs)/home/ankara', params: { place: item.id } })}>
        <Text style={s.placeCategory}>{item.category.toLocaleUpperCase('tr-TR')}</Text><Text style={s.placeName}>{item.name}</Text><Text style={s.placeAddress}>{item.address}</Text>
      </Pressable>
    } />
  </View>;
}
