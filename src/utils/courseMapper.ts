import type { Course, RandomProduct, RandomUser } from '../types';
import { getCourseThumbnailUrl } from './courseImage';

export function mapToCourses(
  products: RandomProduct[],
  instructors: RandomUser[],
): Course[] {
  return products.map((product, index) => {
    const instructor = instructors[index % instructors.length];
    const instructorName = instructor
      ? `${instructor.name.first} ${instructor.name.last}`
      : 'Unknown Instructor';

    return {
      id: String(product.id),
      title: product.title,
      description: product.description,
      thumbnail: getCourseThumbnailUrl(product.id, product.title),
      instructorName,
      instructorAvatar: instructor?.picture.thumbnail ?? '',
      rating: product.rating,
      price: product.price,
      category: product.category,
      brand: product.brand,
    };
  });
}

export function filterCourses(courses: Course[], query: string): Course[] {
  const q = query.trim().toLowerCase();
  if (!q) return courses;
  return courses.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.instructorName.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q),
  );
}
