import type { TravelPlace } from '../types/place';

export const ANKARA_PLACES: TravelPlace[] = [
  {
    id: 'anitkabir', name: 'Anıtkabir', category: 'Tarih · Anıt',
    description: 'Türkiye Cumhuriyeti’nin kurucusu Mustafa Kemal Atatürk’ün anıt mezarı. Anıt alanında müze bölümleri ve tören meydanı da bulunur.',
    address: 'Anıt Caddesi, Tandoğan, Çankaya / Ankara', coordinate: { latitude: 39.92556, longitude: 32.83778 },
    photos: [
      { uri: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Anitkabir.JPG', credit: 'Raskolt · CC BY-SA 2.5', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Anitkabir.JPG' },
      { uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/An%C4%B1tkabir%20-%20Ankara.jpg?width=1280', credit: 'İlke.bahceci · CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:An%C4%B1tkabir_-_Ankara.jpg' },
    ],
  },
  {
    id: 'ankara-kalesi', name: 'Ankara Kalesi', category: 'Tarih · Manzara',
    description: 'Ankara’nın eski kent dokusuna hâkim tepede yer alan kale, surları ve çevresindeki tarihi sokaklarıyla şehrin önemli duraklarından biridir.',
    address: 'Kale Mahallesi, 06230 Altındağ / Ankara', coordinate: { latitude: 39.941664, longitude: 32.865447 },
    photos: [
      { uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Ankara_Kalesi.jpg/1280px-Ankara_Kalesi.jpg', credit: 'Ugur0641 · CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_Kalesi.jpg' },
      { uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ankara_Castle.jpg?width=1280', credit: 'Bernard Gagnon · CC BY-SA', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_Castle.jpg' },
    ],
  },
  {
    id: 'anadolu-medeniyetleri-muzesi', name: 'Anadolu Medeniyetleri Müzesi', category: 'Müze · Tarih',
    description: 'Anadolu arkeolojisine odaklanan müzede Paleolitik Çağ’dan klasik dönemlere uzanan eserleri kronolojik bir akışla görebilirsin.',
    address: 'Gözcü Sokak, Kale Mahallesi, Altındağ / Ankara', coordinate: { latitude: 39.938303, longitude: 32.861947 },
    photos: [
      { uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Anadolu_Medeniyetleri_M%C3%BCzesi.jpg/1280px-Anadolu_Medeniyetleri_M%C3%BCzesi.jpg', credit: 'José Luis Filpo Cabana · CC BY 3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Anadolu_Medeniyetleri_M%C3%BCzesi.jpg' },
      { uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ankara_-_Anadolu_Medeniyetleri_M%C3%BCzesi_1225.jpg?width=1280', credit: 'Phyrexian · CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ankara_-_Anadolu_Medeniyetleri_M%C3%BCzesi_1225.jpg' },
    ],
  },
];

export const SAMSUN_PLACES: TravelPlace[] = [
  {
    id: 'samsun-onur-aniti', city: 'Samsun', name: 'Onur Anıtı', category: 'Tarih · Anıt',
    description: 'Samsun’un simgelerinden Onur Anıtı, Atatürk’ün Samsun’a çıkışını ve Millî Mücadele’nin başlangıcını temsil eder.',
    address: 'Belediye Parkı, İlkadım / Samsun', coordinate: { latitude: 41.289, longitude: 36.3364 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Samsun%20Onur%20An%C4%B1t%C4%B1.jpg?width=1280', credit: '06HAYDAR06 · CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Samsun_Onur_An%C4%B1t%C4%B1.jpg' }],
  },
  {
    id: 'bandirma-vapuru', city: 'Samsun', name: 'Bandırma Vapuru Müzesi', category: 'Müze · Tarih',
    description: 'Bandırma Vapuru’nun birebir kopyasında Millî Mücadele dönemine ait anlatım ve sergileri görebilirsin.',
    address: 'Bandırma Plajı, Canik / Samsun', coordinate: { latitude: 41.3008, longitude: 36.3653 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Band%C4%B1rma%20Vapuru%20M%C3%BCzesi.JPG?width=1280', credit: 'Cobija · CC0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Band%C4%B1rma_Vapuru_M%C3%BCzesi.JPG' }],
  },
  {
    id: 'amisos-tepesi', city: 'Samsun', name: 'Amisos Tepesi', category: 'Tarih · Manzara',
    description: 'Antik tümülüsleri, seyir noktaları ve teleferik bağlantısıyla Samsun’un tarih ve manzarasını bir araya getirir.',
    address: 'Baruthane Mahallesi, İlkadım / Samsun', coordinate: { latitude: 41.31889, longitude: 36.32306 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Amisos%20Tepesi%20kuzey%20t%C3%BCm%C3%BCl%C3%BCs%C3%BC%20giri%C5%9Fi.JPG?width=1280', credit: '𐰇𐱅𐰚𐰤 · CC BY-SA 3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Amisos_Tepesi_kuzey_t%C3%BCm%C3%BCl%C3%BCs%C3%BC_giri%C5%9Fi.JPG' }],
  },
];

export const GUMUSHANE_PLACES: TravelPlace[] = [
  {
    id: 'karaca-magarasi', city: 'Gümüşhane', name: 'Karaca Mağarası', category: 'Doğa · Mağara',
    description: 'Sarkıt, dikit ve farklı mağara oluşumlarıyla tanınan Karaca Mağarası, Torul ilçesi yakınlarındadır.',
    address: 'Cebeli Köyü, Torul / Gümüşhane', coordinate: { latitude: 40.54417, longitude: 39.40278 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Karaca%20Ma%C4%9Faras%C4%B1%20%2812%29.jpg?width=1280', credit: 'En Merker · CC0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Karaca_Ma%C4%9Faras%C4%B1_(12).jpg' }],
  },
  {
    id: 'torul-kalesi', city: 'Gümüşhane', name: 'Torul Kalesi', category: 'Tarih · Manzara',
    description: 'Torul ilçesine hâkim kayalık tepedeki kale, çevredeki vadiyi gören manzara noktalarından biridir.',
    address: 'Kale Mahallesi, Torul / Gümüşhane', coordinate: { latitude: 40.556, longitude: 39.298 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Torul%20Kalesi%20Cam%20Seyir%20Teras%C4%B1.jpg?width=1280', credit: 'Unobay · CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Torul_Kalesi_Cam_Seyir_Teras%C4%B1.jpg' }],
  },
  {
    id: 'suleymaniye-mahallesi', city: 'Gümüşhane', name: 'Süleymaniye Mahallesi', category: 'Tarih · Kültür',
    description: 'Eski Gümüşhane olarak da bilinen mahallede tarihi konutlar ve farklı dönemlerden kalan yapılar bulunur.',
    address: 'Süleymaniye Mahallesi, Merkez / Gümüşhane', coordinate: { latitude: 40.4511, longitude: 39.4555 },
    photos: [{ uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/G%C3%BCm%C3%BC%C5%9Fhane%2030%2007%201991%20altes%20Stadthaus%20im%20S%C3%BCleymaniye-Viertel.jpg?width=1280', credit: 'Volker Höhfeld · CC BY-SA', sourceUrl: 'https://commons.wikimedia.org/wiki/File:G%C3%BCm%C3%BC%C5%9Fhane_30_07_1991_altes_Stadthaus_im_S%C3%BCleymaniye-Viertel.jpg' }],
  },
];

const CITY_PLACES: Record<string, TravelPlace[]> = {
  Ankara: ANKARA_PLACES,
  Samsun: SAMSUN_PLACES,
  'Gümüşhane': GUMUSHANE_PLACES,
};

export function getPlacesForCity(city: string, remotePlaces: TravelPlace[]) {
  const builtInPlaces = CITY_PLACES[city] || [];
  const builtInIds = new Set(builtInPlaces.map((place) => place.id));
  return [
    ...builtInPlaces,
    ...remotePlaces.filter((place) => (place.city || 'Ankara') === city && !builtInIds.has(place.id)),
  ];
}
