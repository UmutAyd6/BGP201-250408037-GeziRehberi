import { Circle, G, Path, Rect } from 'react-native-svg';
import type { MapProvince } from '../data/turkeyMap';
import { OPEN_PROVINCE_CODES } from '../data/turkeyMap';

export function ProvinceLayers({
  provinces,
  onOpen,
  onLocked,
}: {
  provinces: MapProvince[];
  onOpen: (province: MapProvince) => void;
  onLocked: (name: string) => void;
}) {
  return provinces.map((province) => {
    const isOpen = OPEN_PROVINCE_CODES.has(province.code);
    return (
      <G key={province.code}>
        <Path
          d={province.path}
          fill={isOpen ? '#FFFFFF' : '#D0D5D2'}
          stroke={isOpen ? '#48684F' : '#F5F7F4'}
          strokeWidth={isOpen ? 2.2 : 1.3}
          strokeLinejoin="round"
          onPress={() => isOpen ? onOpen(province) : onLocked(province.name)}
          accessibilityLabel={isOpen ? `${province.name}, açık` : `${province.name}, kilitli`}
        />
        {!isOpen && (
          <G onPress={() => onLocked(province.name)}>
            <Path
              d={`M${(province.center.x - 3.4).toFixed(1)},${(province.center.y - 1.5).toFixed(1)} V${(province.center.y - 3.2).toFixed(1)} A3.4,3.4 0 0 1 ${(province.center.x + 3.4).toFixed(1)},${(province.center.y - 3.2).toFixed(1)} V${(province.center.y - 1.5).toFixed(1)}`}
              fill="none"
              stroke="#59615B"
              strokeWidth={1.8}
            />
            <Rect x={province.center.x - 5.4} y={province.center.y - 1.8} width={10.8} height={8.6} rx={1.8} fill="#59615B" />
            <Circle cx={province.center.x} cy={province.center.y + 1.5} r={1} fill="#F1F2EF" />
            <Rect x={province.center.x - 0.45} y={province.center.y + 1.3} width={0.9} height={2} rx={0.4} fill="#F1F2EF" />
          </G>
        )}
      </G>
    );
  });
}
