import { useEffect, useState } from 'react';
import { subscribeFavorites, updateFavorite } from '../services/favorites';

export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => subscribeFavorites(setIds) || undefined, []);

  return { ids, setFavorite: updateFavorite };
}