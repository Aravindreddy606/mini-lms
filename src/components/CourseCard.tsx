import { memo } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CourseImage } from './CourseImage';
import type { Course } from '../types';

interface CourseCardProps {
  course: Course;
  isBookmarked: boolean;
  onPress: () => void;
  onToggleBookmark: () => void;
  compact?: boolean;
}

function CourseCardComponent({
  course,
  isBookmarked,
  onPress,
  onToggleBookmark,
  compact = false,
}: CourseCardProps) {
  const thumbSize = compact ? 80 : 112;

  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        marginHorizontal: compact ? 8 : 16,
        marginBottom: 12,
        borderRadius: 16,
        backgroundColor: '#fff',
        overflow: 'hidden',
        elevation: 2,
        flex: compact ? 1 : undefined,
      }}
    >
      <CourseImage
        uri={course.thumbnail}
        courseId={course.id}
        width={thumbSize}
        height={thumbSize}
      />
      <View style={{ flex: 1, padding: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <Image
            source={{ uri: course.instructorAvatar }}
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              marginRight: 8,
              backgroundColor: '#f1f5f9',
            }}
          />
          <Text style={{ flex: 1, fontSize: 12, color: '#64748b' }} numberOfLines={1}>
            {course.instructorName}
          </Text>
          <Pressable onPress={onToggleBookmark} hitSlop={12}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={isBookmarked ? '#4f46e5' : '#94a3b8'}
            />
          </Pressable>
        </View>
        <Text
          style={{ fontSize: 16, fontWeight: '600', color: '#0f172a', marginBottom: 4 }}
          numberOfLines={2}
        >
          {course.title}
        </Text>
        <Text style={{ fontSize: 12, color: '#64748b' }} numberOfLines={2}>
          {course.description}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <Ionicons name="star" size={14} color="#f59e0b" />
          <Text style={{ marginLeft: 4, fontSize: 12, color: '#475569' }}>
            {course.rating.toFixed(1)}
          </Text>
          <Text style={{ marginLeft: 'auto', fontSize: 12, fontWeight: '600', color: '#4f46e5' }}>
            ${course.price}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export const CourseCard = memo(
  CourseCardComponent,
  (prev, next) =>
    prev.course.id === next.course.id &&
    prev.isBookmarked === next.isBookmarked &&
    prev.compact === next.compact &&
    prev.course.thumbnail === next.course.thumbnail,
);
