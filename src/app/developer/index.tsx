import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { authStyles as s, palette } from '../../components/authStyles';
import { getCurrentDeveloperEmail, logoutUser } from '../../services/auth';
import { removePlace, savePlace } from '../../services/places';
import type { PlaceInput, TravelPlace } from '../../types/place';
import { usePlaces } from '../../context/PlacesContext';
import { findCoordinates } from '../../services/geocoding';

const blank = { city: 'Ankara', name: '', category: '', description: '', address: '', latitude: '', longitude: '' };
const cities = ['Ankara', 'Samsun', 'Gümüşhane'];

export default function DeveloperDashboard() {
  const [email, setEmail] = useState('');
  const [editing, setEditing] = useState<TravelPlace | null>(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [searchingAddress, setSearchingAddress] = useState(false);
  const [error, setError] = useState('');
  const [coordinateMessage, setCoordinateMessage] = useState('');
  const places = usePlaces().filter((place) => cities.includes(place.city || 'Ankara'));

  useEffect(() => {
    getCurrentDeveloperEmail().then((value) => value ? setEmail(value) : router.replace('/developer/login'))
      .catch(() => router.replace('/developer/login'));
  }, []);

  const reset = () => { setEditing(null); setForm(blank); setError(''); setCoordinateMessage(''); };
  const edit = (place: TravelPlace) => {
    setEditing(place);
    setCoordinateMessage('');
    setForm({ city: place.city || 'Ankara', name: place.name, category: place.category, description: place.description, address: place.address,
      latitude: String(place.coordinate.latitude), longitude: String(place.coordinate.longitude) });
  };
  const findAddressCoordinates = async () => {
    if (!form.address.trim()) { setError('Önce adresi yaz.'); return; }
    setSearchingAddress(true);
    setError('');
    setCoordinateMessage('');
    try {
      const coordinate = await findCoordinates(form.address, form.city);
      setForm((current) => ({ ...current, latitude: String(coordinate.latitude), longitude: String(coordinate.longitude) }));
      setCoordinateMessage('Koordinatlar bulundu. Haritadaki pini kontrol et.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Adres aranamadı.');
    } finally {
      setSearchingAddress(false);
    }
  };
  const submit = async () => {
    const latitude = Number(form.latitude.replace(',', '.'));
    const longitude = Number(form.longitude.replace(',', '.'));
    if (!form.name.trim() || !form.category.trim() || !form.description.trim() || !form.address.trim() || !form.latitude.trim() || !form.longitude.trim() || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setError('Tüm alanları doldurup geçerli enlem ve boylam gir.'); return;
    }
    const data: PlaceInput = { name: form.name.trim(), category: form.category.trim(), description: form.description.trim(),
      address: form.address.trim(), city: form.city, coordinate: { latitude, longitude }, photos: editing?.photos || [] };
    setSaving(true); setError('');
    try { await savePlace(data, editing?.id || null); reset(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Kayıt yapılamadı.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (place: TravelPlace) => Alert.alert('Gezi yerini sil', `${place.name} silinsin mi?`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => void removePlace(place.id).catch(() => setError('Silinemedi. Firestore kurallarını kontrol et.')) },
  ]);

  const field = (key: keyof typeof blank, label: string, multiline = false) => <View key={key} style={{ flex: key === 'latitude' || key === 'longitude' ? 1 : undefined }}>
    <Text style={s.label}>{label}</Text>
    <TextInput value={form[key]} onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
      placeholder={label} placeholderTextColor="#9AA19B" multiline={multiline} keyboardType={key === 'latitude' || key === 'longitude' ? 'decimal-pad' : 'default'}
      textAlignVertical={multiline ? 'top' : 'center'} style={[s.input, multiline && { minHeight: 92, paddingTop: 13 }]} />
  </View>;

  return <ScrollView style={s.screen} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 36, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
    <Text style={s.brand}>GEZİ REHBERİ · YÖNETİM</Text>
    <Text style={s.pageTitle}>Geliştirici paneli</Text>
    <Text style={s.pageSubtitle}>Ankara, Samsun ve Gümüşhane gezi noktalarını yönet.</Text>
    <View style={s.profileCard}><Text style={s.profileName}>Geliştirici hesabı</Text><Text style={s.profileDetail}>{email || 'Yükleniyor…'}</Text></View>
    <Pressable style={s.secondary} onPress={() => void logoutUser().then(() => router.replace('/login'))}><Text style={s.secondaryText}>Geliştirici hesabından çıkış yap</Text></Pressable>
    <View style={{ marginTop: 24, padding: 16, borderRadius: 18, backgroundColor: '#FFF' }}>
      <Text style={s.formTitle}>{editing ? 'Gezi yerini düzenle' : 'Yeni gezi yeri ekle'}</Text>
      <Text style={s.pageSubtitle}>Fotoğraflar şimdilik uygulama projesindeki assets klasörüne eklenir.</Text>
      <Text style={s.label}>Şehir</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {cities.map((city) => <Pressable key={city} onPress={() => setForm((current) => ({ ...current, city }))}
          style={[s.secondary, { marginTop: 0, paddingHorizontal: 12, backgroundColor: form.city === city ? '#365540' : '#FFF' }]}>
          <Text style={[s.secondaryText, form.city === city && { color: '#FFF' }]}>{city}</Text>
        </Pressable>)}
      </View>
      {field('name', 'Yer adı')}{field('category', 'Kategori')}{field('description', 'Kısa bilgi', true)}{field('address', 'Adres')}
      <Pressable disabled={searchingAddress} style={[s.secondary, { marginTop: 0, opacity: searchingAddress ? 0.6 : 1 }]} onPress={() => void findAddressCoordinates()}>
        <Text style={s.secondaryText}>{searchingAddress ? 'Adres aranıyor…' : 'Adresten koordinat bul'}</Text>
      </Pressable>
      {!!coordinateMessage && <Text style={[s.pageSubtitle, { color: palette.green, marginTop: 8, marginBottom: 0 }]}>{coordinateMessage}</Text>}
      <View style={{ flexDirection: 'row', gap: 10 }}>{field('latitude', 'Enlem')}{field('longitude', 'Boylam')}</View>
      {!!error && <Text style={s.error}>{error}</Text>}
      <Pressable disabled={saving} style={[s.primary, saving && { opacity: 0.6 }]} onPress={() => void submit()}><Text style={s.primaryText}>{saving ? 'Kaydediliyor…' : editing ? 'Değişiklikleri kaydet' : 'Yeri ekle'}</Text></Pressable>
      {editing && <Pressable style={s.secondary} onPress={reset}><Text style={s.secondaryText}>Düzenlemeyi iptal et</Text></Pressable>}
    </View>
    <Text style={[s.section, { marginBottom: 12 }]}>GEZİ NOKTALARI</Text>
    {places.map((place) => <View key={place.id} style={s.placeCard}>
      <Text style={s.placeCategory}>{place.city || 'Ankara'} · {place.category}</Text><Text style={s.placeName}>{place.name}</Text><Text style={s.placeAddress}>{place.address}</Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Pressable style={[s.secondary, { flex: 1, marginTop: 0 }]} onPress={() => edit(place)}><Text style={s.secondaryText}>Düzenle</Text></Pressable>
        <Pressable style={[s.secondary, { flex: 1, marginTop: 0 }]} onPress={() => confirmDelete(place)}><Text style={{ color: palette.red, fontWeight: '700' }}>Sil</Text></Pressable>
      </View>
    </View>)}
  </ScrollView>;
}
