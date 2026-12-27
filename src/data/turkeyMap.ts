export type MapProvince = { code: number; name: string; path: string; center: { x: number; y: number } };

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
const geoData = require('../../assets/turkiye-iller.json') as ProvinceCollection;
export const MAP_WIDTH = 760;
export const MAP_HEIGHT = 330;
const MAP_PADDING = 18;
export const TILT_DEGREES = 24;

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

export const mapProvinces = projectMap(geoData.features);
export const ankaraProvince = mapProvinces.find((province) => province.code === 6)!;
export const OPEN_PROVINCE_CODES = new Set([6, 29, 55]);

