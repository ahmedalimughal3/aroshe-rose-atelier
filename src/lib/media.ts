const mediaOrigin = 'https://aroshe-rose-atelier.lovable.app';
/** Asset pointers are served by Lovable, not by an external Vercel origin. */
export function portableMedia(url: string) {
  return url.startsWith('/__l5e/') ? `${mediaOrigin}${url}` : url;
}

export function catalogPath(url: string) {
  return url.startsWith('catalog:') ? url.slice('catalog:'.length) : null;
}