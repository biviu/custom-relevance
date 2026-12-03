/**
 * Where the app lives. It is served at biviu.com/maps: the biviu.com worker
 * forwards /maps/* here, so every route sits under BASE_PATH.
 */
export const BASE_PATH = "/maps";
export const SITE_URL = "https://biviu.com";
/** The canonical address of the map, used in share links, metadata and images. */
export const MAPS_URL = `${SITE_URL}${BASE_PATH}`;
export const APP_URL = "https://app.biviu.com";
export const MAIN_ACTION = "Try for free";

/**
 * A path inside the app for plain fetch calls. Link and the router add the
 * base path themselves; fetch does not.
 */
export function apiPath(path: `/${string}`): string {
  return `${BASE_PATH}${path}`;
}
