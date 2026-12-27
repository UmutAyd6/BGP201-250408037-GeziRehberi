import { collection, deleteDoc, doc, onSnapshot, setDoc, Unsubscribe } from 'firebase/firestore';
import { db } from './firebase';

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

export function subscribePlaces(onPlaces: (places: TravelPlace[]) => void, onError: (error: Error) => void): Unsubscribe | null {
  if (!db) return null;
  return onSnapshot(collection(db, 'places'), (snapshot) => {
    onPlaces(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as TravelPlace));
  }, onError);
}

export async function savePlace(input: PlaceInput, id: string | null) {
  if (!db) throw new Error('Firebase bağlantısı kurulamadı. .env ayarlarını kontrol et.');
  const placeRef = id ? doc(db, 'places', id) : doc(collection(db, 'places'));
  await setDoc(placeRef, { ...input, city: input.city || 'Ankara', updatedAt: Date.now() }, { merge: true });
}

export async function removePlace(id: string) {
  if (!db) throw new Error('Firebase bağlantısı kurulamadı. .env ayarlarını kontrol et.');
  await deleteDoc(doc(db, 'places', id));
}
