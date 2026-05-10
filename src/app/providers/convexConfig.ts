export const convexUrl = import.meta.env.VITE_CONVEX_URL;

export function hasConvexUrl() {
  return Boolean(convexUrl);
}
