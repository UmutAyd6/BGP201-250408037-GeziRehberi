import Svg, { Circle, Path } from 'react-native-svg';

export default function TabGlyph({ name, color, size = 24 }: { name: 'home' | 'favorites' | 'search' | 'profile'; color: string; size?: number }) {
  const common = { stroke: color, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    {name === 'home' && <><Path {...common} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></>}
    {name === 'favorites' && <Path {...common} d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />}
    {name === 'search' && <><Circle {...common} cx="10.8" cy="10.8" r="6.8" /><Path {...common} d="m16 16 5 5" /></>}
    {name === 'profile' && <><Circle {...common} cx="12" cy="8" r="4" /><Path {...common} d="M4 21a8 8 0 0 1 16 0" /></>}
  </Svg>;
}
