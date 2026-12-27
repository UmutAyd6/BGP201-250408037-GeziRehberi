import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { getPlacesForCity } from '../../data/cityPlaces';
import { authStyles as s, palette } from '../../components/authStyles';
import { usePlaces } from '../../context/PlacesContext';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const extraPlaces = usePlaces();
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('tr-TR');
    if (!term) return [];
    return ['Ankara', 'Samsun', 'Gümüşhane'].flatMap((city) => getPlacesForCity(city, extraPlaces))
      .filter((place) => [place.name, place.category, place.description, place.address, place.city || 'Ankara'].some((text) => text.toLocaleLowerCase('tr-TR').includes(term)));
  }, [query, extraPlaces]);
  return <View style={s.page}>
    <Text style={s.pageTitle}>Ara</Text><Text style={s.pageSubtitle}>Ankara, Samsun ve Gümüşhane’deki gezi noktalarını bul</Text>
    <TextInput value={query} onChangeText={setQuery} style={[s.input, { borderColor: '#D9DDD5' }]} placeholder="Yer, kategori veya adres ara" placeholderTextColor={palette.muted} autoCorrect={false} returnKeyType="search" />
    <FlatList style={{ marginTop: 17 }} data={results} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled" ListEmptyComponent={<Text style={s.pageSubtitle}>{query ? 'Aramana uygun bir yer bulunamadı.' : 'Aramak için bir kelime yaz.'}</Text>} renderItem={({ item }) =>
      <Pressable style={s.placeCard} onPress={() => {
        const path = item.city === 'Samsun' ? '/(tabs)/home/samsun' : item.city === 'Gümüşhane' ? '/(tabs)/home/gumushane' : '/(tabs)/home/ankara';
        router.push({ pathname: path, params: { place: item.id } } as never);
      }}>
        <Text style={s.placeCategory}>{(item.city || 'Ankara').toLocaleUpperCase('tr-TR')} · {item.category.toLocaleUpperCase('tr-TR')}</Text><Text style={s.placeName}>{item.name}</Text><Text style={s.placeAddress}>{item.address}</Text>
      </Pressable>
    } />
  </View>;
}
