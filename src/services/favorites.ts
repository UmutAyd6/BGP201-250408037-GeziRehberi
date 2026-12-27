import { arrayRemove, arrayUnion, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { auth, db } from './firebase';

export function subscribeFavorites(onIds: (ids: string[]) => void): Unsubscribe | null {
  const user = auth?.currentUser;
  if (!db || !user) return null;

  return onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
    const value = snapshot.data()?.favorites;
    const ids = Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
    onIds(ids);
  }, () => onIds([]));
}

export async function updateFavorite(placeId: string, saved: boolean) {
  const user = auth?.currentUser;
  if (!db || !user) throw new Error('Favori kaydetmek için hesabına giriş yap.');
  await updateDoc(doc(db, 'users', user.uid), { favorites: saved ? arrayUnion(placeId) : arrayRemove(placeId) });
}