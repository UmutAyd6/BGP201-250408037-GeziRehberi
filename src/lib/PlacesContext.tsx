import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { subscribePlaces, type TravelPlace } from './places';

const PlacesContext = createContext<TravelPlace[]>([]);

export function PlacesProvider({ children }: { children: ReactNode }) {
  const [places, setPlaces] = useState<TravelPlace[]>([]);

  useEffect(() => subscribePlaces(setPlaces, () => setPlaces([])) || undefined, []);

  return <PlacesContext.Provider value={places}>{children}</PlacesContext.Provider>;
}

export function usePlaces() {
  return useContext(PlacesContext);
}
