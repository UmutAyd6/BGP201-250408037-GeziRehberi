import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, Region } from 'react-native-maps';
import BottomNavBar from './BottomNavBar';
import { styles } from './mapStyles';
import { usePlaces } from '../context/PlacesContext';
import { useFavorites } from '../hooks/useFavorites';
import { getPlacesForCity } from '../data/cityPlaces';
import type { TravelPlace } from '../types/place';
const ANKARA_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#ECEEEB' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#707872' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F4F5F2' }] },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.fill',
    stylers: [{ color: '#D9DEDA' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#C7CEC8' }],
  },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#D1D6D2' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#C9D0CB' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#BAC2BC' }],
  },
  {
    featureType: 'administrative',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#C3CAC4' }],
  },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#D9E0DC' }] },
];

const CITY_REGIONS: Record<string, Region> = {
  Ankara: { latitude: 39.934, longitude: 32.852, latitudeDelta: 0.035, longitudeDelta: 0.04 },
  Samsun: { latitude: 41.292, longitude: 36.335, latitudeDelta: 0.045, longitudeDelta: 0.05 },
  'Gümüşhane': { latitude: 40.49, longitude: 39.43, latitudeDelta: 0.07, longitudeDelta: 0.075 },
};

export function CityMapScreen({ city, onBack, initialPlaceId }: { city: string; onBack: () => void; initialPlaceId?: string }) {
  const { width, height } = useWindowDimensions();
  const [selectedPlace, setSelectedPlace] = useState<TravelPlace | null>(null);
  const cloudPlaces = usePlaces();
  const [locationPermission, setLocationPermission] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const { ids: favoriteIds, setFavorite } = useFavorites();
  const mapRef = useRef<MapView | null>(null);
  const [drawerPosition] = useState(() => new Animated.Value(-Math.min(width * 0.88, 380)));
  const drawerWidth = Math.min(width * 0.88, 380);
  const initialRegion = CITY_REGIONS[city] || CITY_REGIONS.Ankara;
  const places = useMemo(() => getPlacesForCity(city, cloudPlaces), [city, cloudPlaces]);

  useEffect(() => {
    let active = true;
    Location.getForegroundPermissionsAsync().then((permission) => {
      if (active) setLocationPermission(permission.granted ? 'granted' : 'denied');
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const zoomBy = async (amount: number) => {
    const map = mapRef.current;
    if (!map) return;

    try {
      const camera = await map.getCamera();
      const currentZoom = camera.zoom ?? 15;
      const nextZoom = Math.max(9, Math.min(20, currentZoom + amount));
      map.animateCamera({ zoom: nextZoom }, { duration: 220 });
    } catch {
      map.animateCamera({ zoom: amount > 0 ? 16 : 14 }, { duration: 220 });
    }
  };

  useEffect(() => {
    Animated.spring(drawerPosition, {
      toValue: selectedPlace ? 0 : -drawerWidth,
      useNativeDriver: true,
      damping: 24,
      stiffness: 220,
      mass: 0.85,
    }).start();
  }, [drawerPosition, drawerWidth, selectedPlace]);

  useEffect(() => {
    if (!initialPlaceId) return;
    const place = places.find((item) => item.id === initialPlaceId);
    // Route params select the matching place when this screen opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (place) setSelectedPlace(place);
  }, [initialPlaceId, places]);

  const openDirections = async (place: TravelPlace) => {
    const destination = encodeURIComponent(
      place.coordinate.latitude + ',' + place.coordinate.longitude,
    );
    const mapsUrl = 'https://www.google.com/maps/dir/?api=1&destination=' + destination;
    try {
      await Linking.openURL(mapsUrl);
    } catch {
      Alert.alert('Haritalar açılamadı', 'Google Maps bağlantısını tekrar deneyebilirsin.');
    }
  };
  const selectedIsFavorite = selectedPlace ? favoriteIds.includes(selectedPlace.id) : false;

  return (
    <View style={styles.ankaraScreen}>
      <StatusBar style="dark" />
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        customMapStyle={ANKARA_MAP_STYLE}
        showsUserLocation={locationPermission === 'granted'}
        showsBuildings
        showsIndoors={false}
        showsTraffic={false}
        showsCompass={false}
        toolbarEnabled={false}
        accessibilityLabel={city + ' gezilecek yerler haritası'}
      >
        {places.map((place) => (
          <Marker
            key={place.id}
            coordinate={place.coordinate}
            title={place.name}
            description="Detayları görmek için dokun"
            onPress={() => setSelectedPlace(place)}
            // Android needs to capture the custom marker view after it has rendered.
            tracksViewChanges
          >
            <View style={styles.markerWrap}>
              <View style={styles.markerPin}>
                <Text style={styles.markerDot}>●</Text>
              </View>
              <View style={styles.markerPoint} />
            </View>
          </Marker>
        ))}
      </MapView>

      <View style={[styles.ankaraTopBar, { top: Math.max(18, height * 0.045) }]}>
        <Pressable style={styles.mapBackButton} onPress={onBack} accessibilityLabel="Türkiye haritasına dön">
          <Text style={styles.mapBackArrow}>‹</Text>
        </Pressable>
        <View style={styles.ankaraHeadingCard}>
          <Text style={styles.ankaraEyebrow}>ROTA REHBERİ</Text>
          <Text style={styles.ankaraHeading}>{city}</Text>
        </View>
        <View style={styles.placeCount}>
          <Text style={styles.placeCountNumber}>{places.length}</Text>
          <Text style={styles.placeCountLabel}>yer</Text>
        </View>
      </View>

      {locationPermission === 'denied' && (
        <Pressable style={[styles.locationNotice, { top: Math.max(82, height * 0.12) }]} onPress={() => void Linking.openSettings()}>
          <Text style={styles.locationNoticeText}>Konum izni kapalı. Harita yine kullanılabilir; izin vermek için ayarlara dokun.</Text>
        </Pressable>
      )}

      <View style={styles.ankaraZoomControls}>
        <Pressable
          style={styles.ankaraZoomButton}
          onPress={() => void zoomBy(1)}
          accessibilityRole="button"
          accessibilityLabel="Haritayı yakınlaştır"
        >
          <Text style={styles.ankaraZoomText}>＋</Text>
        </Pressable>
        <View style={styles.ankaraZoomDivider} />
        <Pressable
          style={styles.ankaraZoomButton}
          onPress={() => void zoomBy(-1)}
          accessibilityRole="button"
          accessibilityLabel="Haritayı uzaklaştır"
        >
          <Text style={styles.ankaraZoomText}>−</Text>
        </Pressable>
      </View>

      {!selectedPlace && (
        <View style={styles.mapTip} pointerEvents="none">
          <Text style={styles.mapTipText}>Gezilecek yerleri görmek için pinlere dokun</Text>
        </View>
      )}

      {selectedPlace && (
        <Pressable
          style={styles.drawerScrim}
          onPress={() => setSelectedPlace(null)}
          accessibilityLabel="Detay menüsünü kapat"
        />
      )}
      <Animated.View
        style={[
          styles.placeDrawer,
          {
            width: drawerWidth,
            paddingTop: Math.max(18, height * 0.045),
            transform: [{ translateX: drawerPosition }],
          },
        ]}
        pointerEvents={selectedPlace ? 'auto' : 'none'}
      >
        {selectedPlace && (
          <>
            <View style={styles.drawerHeader}>
              <Pressable
                onPress={() => setSelectedPlace(null)}
                style={styles.drawerCloseButton}
                accessibilityLabel="Menüyü kapat"
              >
                <Text style={styles.drawerCloseText}>‹</Text>
              </Pressable>
              <Text style={styles.drawerHeaderLabel}>YER DETAYI</Text>
              <View style={{ width: 42 }} />
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.drawerContent}
            >
              <View style={styles.photoGalleryWrap}>
                {selectedPlace.photos.length ? <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.photoGallery}>
                  {selectedPlace.photos.map((photo, index) => <View key={photo.uri + index} style={{ width: drawerWidth - 36 }}>
                    <Image source={{ uri: photo.uri }} style={styles.placePhoto} resizeMode="cover" />
                    <Pressable onPress={() => void Linking.openURL(photo.sourceUrl)}><Text style={styles.photoCredit}>Fotoğraf: {photo.credit} · Kaynağı gör</Text></Pressable>
                  </View>)}
                </ScrollView> : <View style={[styles.placePhoto, styles.photoEmpty]}><Text style={styles.photoEmptyText}>Fotoğraf eklenmemiş</Text></View>}
                <Pressable style={styles.favoriteButton} accessibilityRole="button"
                  accessibilityLabel={selectedIsFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                  onPress={() => void setFavorite(selectedPlace.id, !selectedIsFavorite).catch((error: unknown) => Alert.alert('Favori kaydedilemedi', error instanceof Error ? error.message : 'Tekrar deneyebilirsin.'))}>
                  <Text style={[styles.favoriteIcon, selectedIsFavorite && styles.favoriteIconSaved]}>{selectedIsFavorite ? '♥' : '♡'}</Text>
                </Pressable>
              </View>
              <Text style={styles.placeCategory}>{selectedPlace.category.toLocaleUpperCase('tr-TR')}</Text>
              <Text style={styles.placeTitle}>{selectedPlace.name}</Text>
              <Text style={styles.placeDescription}>{selectedPlace.description}</Text>

              <View style={styles.addressBlock}>
                <Text style={styles.detailLabel}>ADRES</Text>
                <Text style={styles.placeAddress}>{selectedPlace.address}</Text>
              </View>

              <Pressable
                style={styles.directionsButton}
                onPress={() => void openDirections(selectedPlace)}
                accessibilityRole="button"
              >
                <Text style={styles.directionsIcon}>➤</Text>
                <Text style={styles.directionsButtonText}>Rota belirle</Text>
              </Pressable>
              <Text style={styles.routeHint}>Yol tarifi Google Maps’te açılır</Text>
            </ScrollView>
          </>
        )}
      </Animated.View>
      <BottomNavBar selected="home" />
    </View>
  );
}

