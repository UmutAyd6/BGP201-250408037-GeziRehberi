export type PlacePhoto = { uri: string; credit: string; sourceUrl: string };

export type TravelPlace = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  city?: string;
  coordinate: { latitude: number; longitude: number };
  photos: PlacePhoto[];
};

export type PlaceInput = Omit<TravelPlace, 'id'>;