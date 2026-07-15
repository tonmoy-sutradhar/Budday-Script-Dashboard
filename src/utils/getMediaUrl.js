// src/utils/getMediaUrl.js
import baseUrl from "@/redux/api/baseUrl";

// baseUrl might be "http://192.168.0.102:3000/api" — strip the path,
// keep only the origin (protocol + host + port), since uploaded files
// are served from the server root (/uploads/...), not under /api.
const SERVER_ORIGIN = new URL(baseUrl).origin;

/**
 * Backend returns relative paths like "/uploads/posts/xxx.jpg".
 * Prefix them with the server's origin so <img> can actually load them.
 * If the value is already a full URL (http://...), leave it as-is.
 */
export const getMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${SERVER_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};
