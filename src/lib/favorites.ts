import { arrayRemove, arrayUnion, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from './firebase';

export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const user = auth?.currentUser;
    if (!db || !user) return;
    return onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      const value = snapshot.data()?.favorites;
      setIds(Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []);
    }, () => setIds([]));
  }, []);

  const setFavorite = async (placeId: string, saved: boolean) => {
    const user = auth?.currentUser;
    if (!db || !user) throw new Error('Favori kaydetmek için hesabına giriş yap.');
    await updateDoc(doc(db, 'users', user.uid), { favorites: saved ? arrayUnion(placeId) : arrayRemove(placeId) });
  };

  return { ids, setFavorite };
}
