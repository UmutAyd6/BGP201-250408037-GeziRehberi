import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Alert,
  Image,
  Linking,
  Modal,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, Region } from 'react-native-maps';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import BottomNavBar from './src/components/BottomNavBar';

type Position = [number, number];
type Ring = Position[];
type Polygon = Ring[];
type Geometry =
  | { type: 'Polygon'; coordinates: Polygon }
  | { type: 'MultiPolygon'; coordinates: Polygon[] };
type Province = {
  properties: { plaka: number; il_adi: string; il_kodu: string };
  geometry: Geometry;
};
type ProvinceCollection = { features: Province[] };
type MapProvince = {
  code: number;
  name: string;
  path: string;
  center: { x: number; y: number };
};

const geoData = require('./assets/turkiye-iller.json') as ProvinceCollection;
const MAP_WIDTH = 760;
const MAP_HEIGHT = 330;
const MAP_PADDING = 18;
const TILT_DEGREES = 24;

function projectMap(features: Province[]): MapProvince[] {
  const longitudeScale = Math.cos((39 * Math.PI) / 180);
  const polygonsFor = (feature: Province): Polygon[] =>
    feature.geometry.type === 'Polygon'
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;

  const points = features.flatMap((feature) =>
    polygonsFor(feature).flatMap((polygon) => polygon.flat()),
  );
  const xs = points.map(([longitude]) => longitude * longitudeScale);
  const ys = points.map(([, latitude]) => -latitude);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min(
    (MAP_WIDTH - MAP_PADDING * 2) / (maxX - minX),
    (MAP_HEIGHT - MAP_PADDING * 2) / (maxY - minY),
  );
  const offsetX = (MAP_WIDTH - (maxX - minX) * scale) / 2;
  const offsetY = (MAP_HEIGHT - (maxY - minY) * scale) / 2;

  const project = ([longitude, latitude]: Position) => ({
    x: offsetX + (longitude * longitudeScale - minX) * scale,
    y: offsetY + (-latitude - minY) * scale,
  });

  const ringCenter = (ring: Ring): Position => {
    let twiceArea = 0;
    let centerX = 0;
    let centerY = 0;

    for (let index = 0; index < ring.length; index += 1) {
      const current = ring[index];
      const next = ring[(index + 1) % ring.length];
      const cross = current[0] * next[1] - next[0] * current[1];
      twiceArea += cross;
      centerX += (current[0] + next[0]) * cross;
      centerY += (current[1] + next[1]) * cross;
    }

    if (Math.abs(twiceArea) < 0.000001) {
      const average = ring.reduce(
        (sum, point) => [sum[0] + point[0], sum[1] + point[1]],
        [0, 0],
      );
      return [average[0] / ring.length, average[1] / ring.length];
    }

    return [centerX / (3 * twiceArea), centerY / (3 * twiceArea)];
  };

  const ringArea = (ring: Ring) => {
    let area = 0;
    for (let index = 0; index < ring.length; index += 1) {
      const current = ring[index];
      const next = ring[(index + 1) % ring.length];
      area += current[0] * next[1] - next[0] * current[1];
    }
    return Math.abs(area);
  };

  return features.map((feature) => {
    const polygons = polygonsFor(feature);
    const path = polygons
      .map((polygon) =>
        polygon
          .map((ring) =>
            ring
              .map((point, index) => {
                const position = project(point);
                return (index === 0 ? 'M' : 'L') +
                  position.x.toFixed(1) +
                  ',' +
                  position.y.toFixed(1);
              })
              .join(' ') + ' Z',
          )
          .join(' '),
      )
      .join(' ');

    const largestRing = polygons
      .map((polygon) => polygon[0])
      .sort((first, second) => ringArea(second) - ringArea(first))[0];
    const center = project(ringCenter(largestRing));

    return {
      code: feature.properties.plaka,
      name: feature.properties.il_adi,
      path,
      center,
    };
  });
}

const mapProvinces = projectMap(geoData.features);
const ankaraProvince = mapProvinces.find((province) => province.code === 6)!;
const OPEN_PROVINCE_CODES = new Set([6, 29, 55]);

export type TravelPlace = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  coordinate: { latitude: number; longitude: number };
  photos: { uri: string; credit: string; sourceUrl: string }[];
};

export const ANKARA_PLACES: TravelPlace[] = [
  {
    id: 'anitkabir',
    name: 'Anıtkabir',
    category: 'Tarih · Anıt',
    description:
      'Türkiye Cumhuriyeti’nin kurucusu Mustafa Kemal Atatürk’ün anıt mezarı. Anıt alanında müze bölümleri ve tören meydanı da bulunur.',
    address: 'Anıt Caddesi, Tandoğan, Çankaya / Ankara',
    coordinate: { latitude: 39.92556, longitude: 32.83778 },
    photos: [
      {
        uri: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Anitkabir.JPG',
        credit: 'Raskolt · CC BY-SA 2.5',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Anitkabir.JPG',
      },
      {
        uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/An%C4%B1tkabir%20-%20Ankara.jpg?width=1280',
        credit: 'İlke.bahceci · CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:An%C4%B1tkabir_-_Ankara.jpg',
      },
    ],
  },
  {
    id: 'ankara-kalesi',
    name: 'Ankara Kalesi',
    category: 'Tarih · Manzara',
    description:
      'Ankara’nın eski kent dokusuna hâkim tepede yer alan kale, surları ve çevresindeki tarihi sokaklarıyla şehrin önemli duraklarından biridir.',
    address: 'Kale Mahallesi, 06230 Altındağ / Ankara',
    coordinate: { latitude: 39.941664, longitude: 32.865447 },
    photos: [
      {
        uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Ankara_Kalesi.jpg/1280px-Ankara_Kalesi.jpg',
        credit: 'Ugur0641 · CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_Kalesi.jpg',
      },
      {
        uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ankara_Castle.jpg?width=1280',
        credit: 'Bernard Gagnon · CC BY-SA',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_Castle.jpg',
      },
    ],
  },
  {
    id: 'anadolu-medeniyetleri-muzesi',
    name: 'Anadolu Medeniyetleri Müzesi',
    category: 'Müze · Tarih',
    description:
      'Anadolu arkeolojisine odaklanan müzede Paleolitik Çağ’dan klasik dönemlere uzanan eserleri kronolojik bir akışla görebilirsin.',
    address: 'Gözcü Sokak, Kale Mahallesi, Altındağ / Ankara',
    coordinate: { latitude: 39.938303, longitude: 32.861947 },
    photos: [
      {
        uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Anadolu_Medeniyetleri_M%C3%BCzesi.jpg/1280px-Anadolu_Medeniyetleri_M%C3%BCzesi.jpg',
        credit: 'José Luis Filpo Cabana · CC BY 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Anadolu_Medeniyetleri_M%C3%BCzesi.jpg',
      },
      {
        uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ankara_-_Anadolu_Medeniyetleri_M%C3%BCzesi_1225.jpg?width=1280',
        credit: 'Phyrexian · CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_-_Anadolu_Medeniyetleri_M%C3%BCzesi_1225.jpg',
      },
    ],
  },
];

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

export function AnkaraMapScreen({ onBack, initialPlaceId }: { onBack: () => void; initialPlaceId?: string }) {
  const { width, height } = useWindowDimensions();
  const [selectedPlace, setSelectedPlace] = useState<TravelPlace | null>(null);
  const mapRef = useRef<MapView | null>(null);
  const drawerPosition = useRef(new Animated.Value(-Math.min(width * 0.88, 380))).current;
  const drawerWidth = Math.min(width * 0.88, 380);
  const initialRegion: Region = {
    latitude: 39.934,
    longitude: 32.852,
    latitudeDelta: 0.035,
    longitudeDelta: 0.04,
  };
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
    const place = ANKARA_PLACES.find((item) => item.id === initialPlaceId);
    if (place) setSelectedPlace(place);
  }, [initialPlaceId]);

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

  return (
    <View style={styles.ankaraScreen}>
      <StatusBar style="dark" />
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        customMapStyle={ANKARA_MAP_STYLE}
        showsBuildings
        showsIndoors={false}
        showsTraffic={false}
        showsCompass={false}
        toolbarEnabled={false}
        accessibilityLabel="Ankara gezilecek yerler haritası"
      >
        {ANKARA_PLACES.map((place) => (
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
          <Text style={styles.ankaraHeading}>Ankara</Text>
        </View>
        <View style={styles.placeCount}>
          <Text style={styles.placeCountNumber}>{ANKARA_PLACES.length}</Text>
          <Text style={styles.placeCountLabel}>yer</Text>
        </View>
      </View>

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
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                style={styles.photoGallery}
              >
                {selectedPlace.photos.map((photo, index) => (
                  <View key={photo.uri + index} style={{ width: drawerWidth - 36 }}>
                    <Image source={{ uri: photo.uri }} style={styles.placePhoto} resizeMode="cover" />
                    <Pressable onPress={() => void Linking.openURL(photo.sourceUrl)}>
                      <Text style={styles.photoCredit}>Fotoğraf: {photo.credit} · Kaynağı gör</Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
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

export default function App() {
  const { width, height } = useWindowDimensions();
  const [lockedProvince, setLockedProvince] = useState<string | null>(null);
  const [zoom, setZoom] = useState(2.35);
  const pan = useRef(new Animated.ValueXY()).current;
  const panOffset = useRef({ x: 0, y: 0 });
  const dragOrigin = useRef({ x: 0, y: 0 });
  const viewport = useRef({ width, height });
  const zoomRef = useRef(zoom);
  viewport.current = { width, height };
  zoomRef.current = zoom;

  useEffect(() => {
    const maxX = Math.max(0, (MAP_WIDTH * zoom - width) / 2);
    const maxY = Math.max(
      0,
      (MAP_HEIGHT * zoom * Math.cos((TILT_DEGREES * Math.PI) / 180) - height) / 2,
    );
    const x = Math.max(-maxX, Math.min(maxX, panOffset.current.x));
    const y = Math.max(-maxY, Math.min(maxY, panOffset.current.y));
    panOffset.current = { x, y };
    pan.setValue({ x, y });
  }, [height, pan, width, zoom]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        dragOrigin.current = { ...panOffset.current };
      },
      onPanResponderMove: (_, gesture) => {
        const { width: viewportWidth, height: viewportHeight } = viewport.current;
        const currentZoom = zoomRef.current;
        const scaledWidth = MAP_WIDTH * currentZoom;
        const scaledHeight =
          MAP_HEIGHT *
          currentZoom *
          Math.cos((TILT_DEGREES * Math.PI) / 180);
        const maxX = Math.max(0, (scaledWidth - viewportWidth) / 2);
        const maxY = Math.max(0, (scaledHeight - viewportHeight) / 2);
        const x = Math.max(
          -maxX,
          Math.min(maxX, dragOrigin.current.x + gesture.dx),
        );
        const y = Math.max(
          -maxY,
          Math.min(maxY, dragOrigin.current.y + gesture.dy),
        );

        pan.setValue({ x, y });
        panOffset.current = { x, y };
      },
    }),
  ).current;

  const provinceLayers = useMemo(
    () =>
      mapProvinces.map((province) => {
        const isOpen = OPEN_PROVINCE_CODES.has(province.code);
        return (
          <G key={province.code}>
            <Path
              d={province.path}
              fill={isOpen ? '#FFFFFF' : '#D0D5D2'}
              stroke={isOpen ? '#48684F' : '#F5F7F4'}
              strokeWidth={isOpen ? 2.2 : 1.3}
              strokeLinejoin="round"
              onPress={() =>
                isOpen
                  ? router.push(
                      province.code === 6
                        ? '/(tabs)/home/ankara'
                        : province.code === 29
                          ? '/(tabs)/home/gumushane'
                          : '/(tabs)/home/samsun',
                    )
                  : setLockedProvince(province.name)
              }
              accessibilityLabel={
                isOpen ? province.name + ', açık' : province.name + ', kilitli'
              }
            />
            {!isOpen && (
              <G onPress={() => setLockedProvince(province.name)}>
                <Path
                  d={
                    'M' +
                    (province.center.x - 3.4).toFixed(1) +
                    ',' +
                    (province.center.y - 1.5).toFixed(1) +
                    ' V' +
                    (province.center.y - 3.2).toFixed(1) +
                    ' A3.4,3.4 0 0 1 ' +
                    (province.center.x + 3.4).toFixed(1) +
                    ',' +
                    (province.center.y - 3.2).toFixed(1) +
                    ' V' +
                    (province.center.y - 1.5).toFixed(1)
                  }
                  fill="none"
                  stroke="#59615B"
                  strokeWidth={1.8}
                />
                <Rect
                  x={province.center.x - 5.4}
                  y={province.center.y - 1.8}
                  width={10.8}
                  height={8.6}
                  rx={1.8}
                  fill="#59615B"
                />
                <Circle
                  cx={province.center.x}
                  cy={province.center.y + 1.5}
                  r={1}
                  fill="#F1F2EF"
                />
                <Rect
                  x={province.center.x - 0.45}
                  y={province.center.y + 1.3}
                  width={0.9}
                  height={2}
                  rx={0.4}
                  fill="#F1F2EF"
                />
              </G>
            )}
          </G>
        );
      }),
    [],
  );

  const zoomBy = (amount: number) => {
    setZoom((current) => Math.max(0.5, Math.min(3.2, current + amount)));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View
        style={styles.mapViewport}
        {...panResponder.panHandlers}
      >
        <Animated.View
          style={[
            styles.panLayer,
            {
              left: (width - MAP_WIDTH) / 2,
              top: (height - MAP_HEIGHT) / 2,
              transform: pan.getTranslateTransform(),
            },
          ]}
        >
          <View
            style={[
              styles.mapPlane,
              {
                transform: [
                  { perspective: 1250 },
                  { rotateX: TILT_DEGREES + 'deg' },
                  { rotateZ: '-5deg' },
                  { scale: zoom },
                ],
              },
            ]}
          >
            <Svg
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              viewBox={'0 0 ' + MAP_WIDTH + ' ' + MAP_HEIGHT}
            >
              <G transform="translate(0 16)">
                {mapProvinces.map((province) => (
                  <Path
                    key={'shadow-' + province.code}
                    d={province.path}
                    fill="#9CAAA2"
                    stroke="#9CAAA2"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    pointerEvents="none"
                  />
                ))}
              </G>
              {provinceLayers}
              <G pointerEvents="none">
                <Circle
                  cx={ankaraProvince.center.x}
                  cy={ankaraProvince.center.y - 12}
                  r={4.2}
                  fill="#48684F"
                />
                {mapProvinces
                  .filter((province) => OPEN_PROVINCE_CODES.has(province.code))
                  .map((province) => (
                    <SvgText
                      key={'label-' + province.code}
                      x={province.center.x}
                      y={province.center.y + 7}
                      fill="#36543D"
                      fontSize={province.code === 29 ? 5 : province.code === 55 ? 8 : 10}
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {province.name.toLocaleUpperCase('tr-TR')}
                    </SvgText>
                  ))}
              </G>
            </Svg>
          </View>
        </Animated.View>
      </View>

      <View style={styles.topOverlay} pointerEvents="box-none">
        <View>
          <Text style={styles.brand}>ROTA REHBERİ</Text>
          <Text style={styles.heading}>Türkiye’yi keşfet</Text>
        </View>
        <View style={styles.dragHint}>
          <Text style={styles.dragHintText}>Haritayı sürükle</Text>
        </View>
      </View>

      <View style={styles.sideControls}>
        <Pressable
          style={styles.controlButton}
          onPress={() => zoomBy(0.2)}
          accessibilityLabel="Haritayı yakınlaştır"
        >
          <Text style={styles.controlText}>＋</Text>
        </Pressable>
        <Pressable
          style={styles.controlButton}
          onPress={() => zoomBy(-0.2)}
          accessibilityLabel="Haritayı uzaklaştır"
        >
          <Text style={styles.controlText}>−</Text>
        </Pressable>
      </View>

      <Text style={styles.attributionOverlay}>© OpenStreetMap katkıcıları (ODbL)</Text>
      <BottomNavBar selected="home" />

      <Modal
        transparent
        visible={lockedProvince !== null}
        animationType="fade"
        onRequestClose={() => setLockedProvince(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setLockedProvince(null)}
        >
          <Pressable style={styles.lockedDialog} onPress={() => undefined}>
            <Text style={styles.dialogLock}>🔒</Text>
            <Text style={styles.dialogTitle}>{lockedProvince} yakında</Text>
            <Text style={styles.dialogCopy}>
              Bu il gezi rehberine eklendiğinde burada keşfedilebilir olacak.
            </Text>
            <Pressable
              style={styles.dialogButton}
              onPress={() => setLockedProvince(null)}
            >
              <Text style={styles.dialogButtonText}>Tamam</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ankaraScreen: {
    flex: 1,
    backgroundColor: '#E6E9E4',
  },
  ankaraTopBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapBackButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    shadowColor: '#24362B',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  mapBackArrow: {
    color: '#334438',
    fontSize: 34,
    lineHeight: 39,
    marginTop: -4,
  },
  ankaraHeadingCard: {
    flex: 1,
    marginHorizontal: 10,
    borderRadius: 17,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.96)',
    shadowColor: '#24362B',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  ankaraEyebrow: {
    color: '#738276',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 1,
  },
  ankaraHeading: {
    color: '#27372C',
    fontSize: 19,
    fontWeight: '800',
  },
  placeCount: {
    minWidth: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#405740',
    elevation: 3,
  },
  placeCountNumber: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 17,
  },
  placeCountLabel: {
    color: '#DDE8DB',
    fontSize: 8,
    fontWeight: '700',
  },
  mapTip: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 78,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.94)',
    shadowColor: '#24362B',
    shadowOpacity: 0.12,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  mapTipText: {
    color: '#4C5B50',
    fontSize: 11,
    fontWeight: '700',
  },
  ankaraZoomControls: {
    position: 'absolute',
    right: 16,
    bottom: 112,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#25352A',
    shadowOpacity: 0.16,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  ankaraZoomButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ankaraZoomText: {
    color: '#435A4A',
    fontSize: 25,
    lineHeight: 29,
    fontWeight: '500',
  },
  ankaraZoomDivider: {
    height: 1,
    marginHorizontal: 9,
    backgroundColor: '#E3E8E3',
  },
  markerWrap: {
    alignItems: 'center',
  },
  markerPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#49694E',
    shadowColor: '#1D2D22',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  markerDot: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 13,
  },
  markerPoint: {
    width: 9,
    height: 9,
    marginTop: -5,
    transform: [{ rotate: '45deg' }],
    backgroundColor: '#49694E',
    borderBottomRightRadius: 2,
  },
  drawerScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 29, 23, 0.28)',
  },
  placeDrawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 66,
    backgroundColor: '#FFFFFF',
    borderTopRightRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    shadowColor: '#142018',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    shadowOffset: { width: 5, height: 0 },
    elevation: 14,
  },
  drawerHeader: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  drawerCloseButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F1F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerCloseText: {
    color: '#3D5341',
    fontSize: 32,
    lineHeight: 37,
    marginTop: -4,
  },
  drawerHeaderLabel: {
    color: '#7A877A',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  drawerContent: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  photoGallery: {
    marginTop: 14,
    marginBottom: 20,
  },
  placePhoto: {
    width: '100%',
    height: 195,
    borderRadius: 20,
    backgroundColor: '#E7EBE6',
  },
  photoCredit: {
    color: '#89938B',
    fontSize: 8,
    marginTop: 6,
    marginLeft: 2,
  },
  placeCategory: {
    color: '#6B806D',
    fontSize: 9,
    letterSpacing: 1.3,
    fontWeight: '800',
    marginBottom: 7,
  },
  placeTitle: {
    color: '#26352B',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  placeDescription: {
    color: '#667268',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 11,
  },
  addressBlock: {
    borderTopWidth: 1,
    borderTopColor: '#E9EDE8',
    marginTop: 21,
    paddingTop: 16,
  },
  detailLabel: {
    color: '#7A877A',
    fontSize: 9,
    letterSpacing: 1.3,
    fontWeight: '800',
    marginBottom: 7,
  },
  placeAddress: {
    color: '#344438',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    borderRadius: 17,
    marginTop: 22,
    backgroundColor: '#405740',
    shadowColor: '#405740',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  directionsIcon: {
    color: '#E6F0E3',
    fontSize: 16,
    marginRight: 9,
  },
  directionsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  routeHint: {
    color: '#909990',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 9,
  },
  screen: {
    flex: 1,
    backgroundColor: '#C8D9D7',
  },
  mapViewport: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  panLayer: {
    position: 'absolute',
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
  },
  mapPlane: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    shadowColor: '#394A43',
    shadowOffset: { width: 0, height: 27 },
    shadowOpacity: 0.34,
    shadowRadius: 22,
    elevation: 15,
  },
  topOverlay: {
    position: 'absolute',
    top: 12,
    left: 21,
    right: 21,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    color: '#4F665E',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.9,
    marginBottom: 5,
  },
  heading: {
    color: '#1F302C',
    fontSize: 23,
    fontWeight: '800',
  },
  dragHint: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.78)',
  },
  dragHintText: {
    color: '#55645C',
    fontSize: 10,
    fontWeight: '700',
  },
  sideControls: {
    position: 'absolute',
    right: 17,
    bottom: 144,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.88)',
    elevation: 4,
    shadowColor: '#304139',
    shadowOpacity: 0.12,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
  },
  controlButton: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: {
    color: '#435A4A',
    fontSize: 25,
    lineHeight: 29,
    fontWeight: '500',
  },
  attributionOverlay: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 69,
    color: '#718078',
    fontSize: 8,
    textAlign: 'center',
  },
  cityPage: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 12,
  },
  backArrow: {
    color: '#29362C',
    fontSize: 31,
    marginTop: -3,
    marginRight: 7,
  },
  backLabel: {
    color: '#536153',
    fontSize: 13,
    fontWeight: '700',
  },
  cityTitle: {
    color: '#273128',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 21,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 32, 26, 0.32)',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  lockedDialog: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 25,
  },
  dialogLock: {
    fontSize: 31,
    marginBottom: 10,
  },
  dialogTitle: {
    color: '#273128',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 7,
  },
  dialogCopy: {
    color: '#777E74',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 18,
  },
  dialogButton: {
    backgroundColor: '#405740',
    borderRadius: 14,
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 12,
  },
  dialogButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
