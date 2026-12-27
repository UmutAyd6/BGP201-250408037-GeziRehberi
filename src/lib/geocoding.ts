type PhotonResponse = {
  features?: {
    geometry?: { coordinates?: [number, number] };
  }[];
};

export async function findCoordinates(address: string, city: string) {
  const query = encodeURIComponent(address.trim() + ', ' + city + ', Türkiye');
  const response = await fetch('https://photon.komoot.io/api/?q=' + query + '&limit=1&lang=tr');

  if (!response.ok) throw new Error('Adres arama servisine ulaşılamadı.');

  const result = (await response.json()) as PhotonResponse;
  const coordinates = result.features?.[0]?.geometry?.coordinates;

  if (!coordinates) throw new Error('Bu adres bulunamadı. Adresi kısaltıp tekrar deneyebilirsin.');

  return { latitude: coordinates[1], longitude: coordinates[0] };
}
