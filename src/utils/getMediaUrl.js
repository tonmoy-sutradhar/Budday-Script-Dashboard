// src/utils/getMediaUrl.js
import baseUrl from "@/redux/api/baseUrl";
const SERVER_ORIGIN = new URL(baseUrl).origin;

export const getMediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${SERVER_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};
