import Svg, { Circle, Path } from 'react-native-svg';

export default function TabGlyph({ name, color, size = 24 }: { name: 'home' | 'suggestions' | 'search' | 'profile'; color: string; size?: number }) {
  const common = { stroke: color, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    {name === 'home' && <><Path {...common} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></>}
    {name === 'suggestions' && <><Path {...common} d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8" /><Circle {...common} cx="12" cy="12" r="4" /></>}
    {name === 'search' && <><Circle {...common} cx="10.8" cy="10.8" r="6.8" /><Path {...common} d="m16 16 5 5" /></>}
    {name === 'profile' && <><Circle {...common} cx="12" cy="8" r="4" /><Path {...common} d="M4 21a8 8 0 0 1 16 0" /></>}
  </Svg>;
}
