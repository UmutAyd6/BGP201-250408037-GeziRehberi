import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';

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

export default function App() {
  const { width, height } = useWindowDimensions();
  const [showAnkara, setShowAnkara] = useState(false);
  const [lockedProvince, setLockedProvince] = useState<string | null>(null);
  const [zoom, setZoom] = useState(2.35);
  const pan = useRef(new Animated.ValueXY()).current;
  const panOffset = useRef({ x: 0, y: 0 });
  const dragOrigin = useRef({ x: 0, y: 0 });
  const viewport = useRef({ width, height });
  const zoomRef = useRef(zoom);
  viewport.current = { width, height };
  zoomRef.current = zoom;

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
        const isAnkara = province.code === 6;
        return (
          <G key={province.code}>
            <Path
              d={province.path}
              fill={isAnkara ? '#FFFFFF' : '#D0D5D2'}
              stroke={isAnkara ? '#48684F' : '#F5F7F4'}
              strokeWidth={isAnkara ? 2.2 : 1.3}
              strokeLinejoin="round"
              onPress={() =>
                isAnkara
                  ? setShowAnkara(true)
                  : setLockedProvince(province.name)
              }
              accessibilityLabel={
                isAnkara ? 'Ankara, açık' : province.name + ', kilitli'
              }
            />
            {!isAnkara && (
              <G pointerEvents="none">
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
    setZoom((current) => Math.max(1.65, Math.min(3.2, current + amount)));
  };

  if (showAnkara) {
    return (
      <SafeAreaView style={styles.ankaraPage}>
        <StatusBar style="dark" />
        <Pressable
          onPress={() => setShowAnkara(false)}
          style={styles.backButton}
          accessibilityLabel="Haritaya dön"
        >
          <Text style={styles.backArrow}>‹</Text>
          <Text style={styles.backLabel}>Haritaya dön</Text>
        </Pressable>
        <Text style={styles.ankaraTitle}>Ankara</Text>
      </SafeAreaView>
    );
  }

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
                <SvgText
                  x={ankaraProvince.center.x}
                  y={ankaraProvince.center.y + 7}
                  fill="#36543D"
                  fontSize={10}
                  fontWeight="bold" textAnchor="middle"
                >
                  ANKARA
                </SvgText>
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

      <View style={styles.bottomOverlay} pointerEvents="box-none">
        <View style={styles.legendCard}>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={styles.openSwatch} />
              <Text style={styles.legendText}>Ankara açık</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={styles.lockedSwatch} />
              <Text style={styles.legendText}>Diğer iller kilitli</Text>
            </View>
          </View>
          <Text style={styles.attribution}>
            Haritayı parmağınla kaydırıp şehirleri keşfet
          </Text>
        </View>
      </View>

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
  bottomOverlay: {
    position: 'absolute',
    left: 16,
    right: 74,
    bottom: 14,
  },
  legendCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#304139',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  openSwatch: {
    width: 14,
    height: 14,
    backgroundColor: '#FFFFFF',
    borderColor: '#48684F',
    borderWidth: 1.2,
    borderRadius: 4,
    marginRight: 6,
  },
  lockedSwatch: {
    width: 14,
    height: 14,
    backgroundColor: '#D0D5D2',
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    color: '#5F6B63',
    fontSize: 10,
    fontWeight: '700',
  },
  attribution: {
    color: '#89938C',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 8,
  },
  ankaraPage: {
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
  ankaraTitle: {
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




