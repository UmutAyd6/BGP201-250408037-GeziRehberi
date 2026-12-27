import { FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { getPlacesForCity } from '../../data/cityPlaces';
import { authStyles as s } from '../../components/authStyles';
import { useFavorites } from '../../hooks/useFavorites';
import { usePlaces } from '../../context/PlacesContext';

export default function FavoritesScreen() {
  const { ids } = useFavorites();
  const extraPlaces = usePlaces();
  const places = ['Ankara', 'Samsun', 'Gümüşhane']
    .flatMap((city) => getPlacesForCity(city, extraPlaces))
    .filter((place) => ids.includes(place.id));

  return <View style={s.page}>
    <Text style={s.pageTitle}>Favoriler</Text>
    <Text style={s.pageSubtitle}>Kaydettiğin gezi noktaları</Text>
    <FlatList data={places} keyExtractor={(place) => place.id} contentContainerStyle={{ paddingBottom: 84, flexGrow: 1 }}
      ListEmptyComponent={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 64 }}><Text style={s.placeName}>Henüz favori yok</Text><Text style={[s.pageSubtitle, { textAlign: 'center', marginTop: 6 }]}>Haritadaki bir yeri açıp kalp simgesine dokun.</Text></View>}
      renderItem={({ item }) => <Pressable style={s.placeCard} onPress={() => {
        const path = item.city === 'Samsun' ? '/(tabs)/home/samsun' : item.city === 'Gümüşhane' ? '/(tabs)/home/gumushane' : '/(tabs)/home/ankara';
        router.push({ pathname: path, params: { place: item.id } } as never);
      }}>
        <Text style={s.placeCategory}>{(item.city || 'Ankara').toLocaleUpperCase('tr-TR')} · {item.category.toLocaleUpperCase('tr-TR')}</Text>
        <Text style={s.placeName}>{item.name}</Text>
        <Text style={s.placeDescription} numberOfLines={2}>{item.description}</Text>
        <Text style={s.placeAddress}>{item.address}</Text>
      </Pressable>} />
  </View>;
}
