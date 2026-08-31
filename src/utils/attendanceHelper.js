import * as Location from 'expo-location';

/**
 * Returns date in YYYY-MM-DD format
 */
export function getCurrentDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns time in HH:mm:ss format
 */
export function getCurrentTimeString(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Generates Google Maps search URL from coordinates
 */
export function getGoogleMapsUrl(latitude, longitude) {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}

/**
 * Resolves coordinates to readable location name via reverse geocoding
 */
export async function getReadableLocationName(latitude, longitude) {
  try {
    const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (geo && geo.length > 0) {
      const item = geo[0];
      const parts = [
        item.name,
        item.street,
        item.district || item.subregion || item.city,
        item.region,
        item.country,
      ].filter((p) => Boolean(p) && typeof p === 'string' && p.trim().length > 0);

      const uniqueParts = Array.from(new Set(parts));
      if (uniqueParts.length > 0) {
        return uniqueParts.join(', ');
      }
    }
  } catch (err) {
    console.warn('Reverse geocode error:', err);
  }
  return `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
}
