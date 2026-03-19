/**
 * Base URL for API requests. Leave unset when frontend and API are same origin
 * (e.g. full-stack on Render). Set to backend URL when frontend is on Netlify
 * and API is hosted elsewhere (e.g. VITE_API_URL=https://your-api.onrender.com).
 */
export function getApiBase(): string {
  const url = import.meta.env.VITE_API_URL as string | undefined;
  return url ? url.replace(/\/$/, "") : "";
}
