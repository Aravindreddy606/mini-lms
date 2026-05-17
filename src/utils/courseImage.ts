export function getCourseThumbnailUrl(productId: number | string, title: string): string {
  const seed = encodeURIComponent(String(productId));
  const slug = encodeURIComponent(title.trim().slice(0, 24) || 'course');
  return `https://picsum.photos/seed/${seed}-${slug}/400/400`;
}

export function getCourseThumbnailFallback(productId: number | string): string {
  return `https://robohash.org/course-${productId}.png?size=200x200&set=set4`;
}
