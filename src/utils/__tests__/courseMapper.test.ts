import { filterCourses, mapToCourses } from '../courseMapper';
import type { RandomProduct, RandomUser } from '../../types';

const mockProduct: RandomProduct = {
  id: 1,
  title: 'React Native Mastery',
  description: 'Learn mobile development',
  price: 99,
  discountPercentage: 10,
  rating: 4.8,
  stock: 50,
  brand: 'TechEd',
  category: 'development',
  thumbnail: 'https://example.com/thumb.jpg',
  images: [],
};

const mockInstructor: RandomUser = {
  id: 1,
  gender: 'male',
  name: { title: 'Mr', first: 'John', last: 'Doe' },
  email: 'john@example.com',
  picture: {
    large: 'https://example.com/l.jpg',
    medium: 'https://example.com/m.jpg',
    thumbnail: 'https://example.com/t.jpg',
  },
};

describe('courseMapper', () => {
  it('maps products and instructors to courses', () => {
    const courses = mapToCourses([mockProduct], [mockInstructor]);
    expect(courses).toHaveLength(1);
    expect(courses[0].title).toBe('React Native Mastery');
    expect(courses[0].instructorName).toBe('John Doe');
    expect(courses[0].id).toBe('1');
    expect(courses[0].thumbnail).toContain('picsum.photos');
  });

  it('filters courses by search query', () => {
    const courses = mapToCourses([mockProduct], [mockInstructor]);
    const filtered = filterCourses(courses, 'react');
    expect(filtered).toHaveLength(1);
    expect(filterCourses(courses, 'xyz')).toHaveLength(0);
  });
});
