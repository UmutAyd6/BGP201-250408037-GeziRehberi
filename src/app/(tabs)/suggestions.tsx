import { FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ANKARA_PLACES } from '../../../App';
import { authStyles as s } from '../../components/authStyles';

export default function SuggestionsScreen() {
  return <View style={s.page}>
    <Text style={s.pageTitle}>Öneriler</Text><Text style={s.pageSubtitle}>Ankara’da keşfedebileceğin yerler</Text>
    <FlatList data={ANKARA_PLACES} keyExtractor={(item) => item.id} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }} renderItem={({ item }) =>
      <Pressable style={s.placeCard} onPress={() => router.push({ pathname: '/(tabs)/home/ankara', params: { place: item.id } })}>
        <Text style={s.placeCategory}>{item.category.toLocaleUpperCase('tr-TR')}</Text><Text style={s.placeName}>{item.name}</Text><Text style={s.placeDescription} numberOfLines={2}>{item.description}</Text><Text style={s.placeAddress}>{item.address}</Text>
      </Pressable>
    } />
  </View>;
}
