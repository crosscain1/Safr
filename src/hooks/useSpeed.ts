import { useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { useStore } from '../context/store';

const MPH_FACTOR = 2.23694; // meters/s → mph

export function useSpeed(active: boolean) {
  const setSpeed = useStore((s) => s.setSpeed);
  const setUsingRealGPS = useStore((s) => s.setUsingRealGPS);
  const subRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    if (!active) {
      subRef.current?.remove();
      setSpeed(0);
      setUsingRealGPS(false);
      return;
    }

    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status !== 'granted') {
        setUsingRealGPS(false);
        return;
      }

      setUsingRealGPS(true);

      subRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 0,
        },
        (loc) => {
          const mps = loc.coords.speed ?? 0;
          const mph = Math.max(0, mps) * MPH_FACTOR;
          setSpeed(mph);
        }
      );
    })();

    return () => {
      cancelled = true;
      subRef.current?.remove();
      subRef.current = null;
    };
  }, [active]);
}
