import { projects as source } from '../data.js';

// Only the existing, provenance-mapped V04 media is used. Research assets stay outside this app.
const mediaURL = value => value ? new URL(value, new URL('../', import.meta.url)).href : value;
export const projects = source.map(project => ({
  ...project,
  cover: mediaURL(project.cover),
  items: project.items.map(item => ({
    ...item, image: mediaURL(item.image), small: mediaURL(item.small), src: mediaURL(item.src), model: mediaURL(item.model),
  })),
}));
export const items = projects.flatMap(project => project.items.map((item, index) => ({
  key: `${project.id}:${index}`, projectId: project.id, index, project, item,
})));

// Reordered series write stable film IDs while continuing to read their earlier numeric links.
export function mediaBookmark(project, index) {
  return (project.legacyMediaBookmarks && project.items[index]?.filmId) || index;
}

export function mediaIndexFromBookmark(project, bookmark) {
  if (project.legacyMediaBookmarks && bookmark !== undefined) {
    const filmId = project.legacyMediaBookmarks[bookmark] ?? bookmark;
    const index = project.items.findIndex(item => item.filmId === filmId);
    if (index !== -1) return index;
  }
  return Math.max(0, Math.min(project.items.length - 1, Math.trunc(Number(bookmark) || 0)));
}
