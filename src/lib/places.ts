/**
 * Google Places API (New) - nota y cantidad de reseñas en el build.
 * La API vieja (maps/api/place/details) ya no se habilita en claves nuevas.
 * Requiere "Places API (New)" habilitada y GOOGLE_PLACES_API_KEY.
 * @see https://developers.google.com/maps/documentation/places/web-service/place-details
 */

const PLACE_DETAILS_URL = "https://places.googleapis.com/v1/places/";

export interface PlaceRatingResult {
  rating?: number;
  user_ratings_total?: number;
}

/**
 * Nota y cantidad de reseñas de un lugar. Devuelve {} si falta la clave o el placeId, o si falla.
 */
export async function fetchPlaceRating(
  apiKey: string | undefined,
  placeId: string | undefined
): Promise<PlaceRatingResult> {
  const key = apiKey?.trim();
  const id = placeId?.trim();
  if (!key || !id) return {};

  try {
    const res = await fetch(`${PLACE_DETAILS_URL}${encodeURIComponent(id)}?languageCode=es`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount",
      },
    });
    if (!res.ok) return {};

    const json = (await res.json()) as { rating?: number; userRatingCount?: number };
    if (typeof json.rating !== "number") return {};

    return {
      rating: json.rating,
      user_ratings_total: json.userRatingCount,
    };
  } catch {
    return {};
  }
}
