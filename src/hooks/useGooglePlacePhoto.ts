import { useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';

export interface GooglePlacePhotoData {
  photoUri: string;
  authorName: string | null;
  authorUri: string | null;
  googleMapsUri: string | null;
}

interface PlacePhotoLike {
  getURI: (options?: { maxWidth?: number; maxHeight?: number }) => string;
  authorAttributions?: Array<{
    displayName?: string | null;
    uri?: string | null;
  }>;
  googleMapsURI?: string | null;
}

interface PlaceLike {
  id?: string;
  displayName?: string | null;
  photos?: PlacePhotoLike[];
  googleMapsURI?: string | null;
}

interface PlaceClassLike {
  searchByText: (request: {
    textQuery: string;
    fields: string[];
    maxResultCount?: number;
    region?: string;
    language?: string;
  }) => Promise<{ places?: PlaceLike[] }>;
}

/**
 * In-memory per-page-load request deduplication only (cleared on reload).
 * Never persisted to localStorage/sessionStorage per Google Maps Platform ToS §3.2.3(b).
 */
const inFlightRequests: Record<string, Promise<GooglePlacePhotoData | null>> = {};
const pageSessionPhotos: Record<string, GooglePlacePhotoData | null> = {};

function isQuotaError(err: unknown): boolean {
  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
      ? `${err.name} ${err.message}`
      : JSON.stringify(err ?? '');
  return /OVER_QUERY_LIMIT|RESOURCE_EXHAUSTED|QuotaExceededError|OverQuotaMapError|429/i.test(
    raw
  );
}

function getRequestKey(
  mapQuery: string,
  maxWidth: number,
  maxHeight: number
): string {
  return `${mapQuery}__${maxWidth}x${maxHeight}`;
}

export function useGooglePlacePhoto(
  mapQuery: string,
  enabled: boolean,
  maxWidth = 800,
  maxHeight = 520
): {
  photo: GooglePlacePhotoData | null;
  loading: boolean;
} {
  const placesLib = useMapsLibrary('places');
  const requestKey = getRequestKey(mapQuery, maxWidth, maxHeight);
  const hasCached = Object.prototype.hasOwnProperty.call(
    pageSessionPhotos,
    requestKey
  );

  const [photo, setPhoto] = useState<GooglePlacePhotoData | null>(
    hasCached ? pageSessionPhotos[requestKey] : null
  );
  const [loading, setLoading] = useState<boolean>(!hasCached && enabled);

  useEffect(() => {
    if (!enabled || !mapQuery) {
      return;
    }

    if (Object.prototype.hasOwnProperty.call(pageSessionPhotos, requestKey)) {
      setPhoto(pageSessionPhotos[requestKey]);
      setLoading(false);
      return;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      setLoading(false);
      return;
    }

    if (!placesLib) {
      setLoading(true);
      return;
    }

    const PlaceCtor = (placesLib as unknown as { Place?: PlaceClassLike }).Place;
    if (!PlaceCtor || typeof PlaceCtor.searchByText !== 'function') {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    let pending = inFlightRequests[requestKey];
    if (!pending) {
      pending = PlaceCtor.searchByText({
        textQuery: mapQuery,
        fields: ['id', 'displayName', 'photos', 'googleMapsURI'],
        maxResultCount: 1,
        region: 'IN',
        language: 'en',
      })
        .then((response) => {
          const place = response?.places?.[0];
          const firstPhoto = place?.photos?.[0];
          if (!firstPhoto || typeof firstPhoto.getURI !== 'function') {
            pageSessionPhotos[requestKey] = null;
            return null;
          }

          const photoUri = firstPhoto.getURI({ maxWidth, maxHeight });
          const primaryAttr = firstPhoto.authorAttributions?.[0];
          const result: GooglePlacePhotoData = {
            photoUri,
            authorName: primaryAttr?.displayName ?? null,
            authorUri: primaryAttr?.uri ?? null,
            googleMapsUri:
              firstPhoto.googleMapsURI ?? place?.googleMapsURI ?? null,
          };
          pageSessionPhotos[requestKey] = result;
          return result;
        })
        .catch((err: unknown) => {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          pageSessionPhotos[requestKey] = null;
          return null;
        })
        .finally(() => {
          delete inFlightRequests[requestKey];
        });

      inFlightRequests[requestKey] = pending;
    }

    pending.then((resolved) => {
      if (cancelled) return;
      setPhoto(resolved);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [placesLib, mapQuery, enabled, maxWidth, maxHeight, requestKey]);

  return { photo, loading };
}
