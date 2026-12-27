import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, SafeAreaView, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import BottomNavBar from './BottomNavBar';
import { ProvinceLayers } from './ProvinceLayers';
import { styles } from './mapStyles';
import { MAP_WIDTH, MAP_HEIGHT, TILT_DEGREES, mapProvinces, ankaraProvince, OPEN_PROVINCE_CODES } from '../data/turkeyMap';
export default function App() {
  const { width, height } = useWindowDimensions();
  const [lockedProvince, setLockedProvince] = useState<string | null>(null);
  const [zoom, setZoom] = useState(2.35);
  const [pan] = useState(() => new Animated.ValueXY());
  const panOffset = useRef({ x: 0, y: 0 });
  const dragOrigin = useRef({ x: 0, y: 0 });
  const viewport = useRef({ width, height });
  const zoomRef = useRef(zoom);
  useEffect(() => {
    viewport.current = { width, height };
    zoomRef.current = zoom;
  }, [height, width, zoom]);

  useEffect(() => {
    const requestLocationPermission = async () => {
      try {
        const current = await Location.getForegroundPermissionsAsync();
        if (current.status === 'undetermined') {
          await Location.requestForegroundPermissionsAsync();
        }
      } catch {
        // The guide remains usable when location access is unavailable or denied.
      }
    };
    void requestLocationPermission();
  }, []);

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

  // PanResponder is initialized once and reads the latest values via refs.
  // eslint-disable-next-line react-hooks/refs
  const [panResponder] = useState(() =>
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
              <ProvinceLayers
                provinces={mapProvinces}
                onLocked={setLockedProvince}
                onOpen={(province) => router.push(
                  province.code === 6
                    ? '/(tabs)/home/ankara'
                    : province.code === 29
                      ? '/(tabs)/home/gumushane'
                      : '/(tabs)/home/samsun',
                )}
              />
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

