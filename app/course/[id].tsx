import { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { Image } from 'react-native';
import { CourseImage } from '../../src/components/CourseImage';
import { Ionicons } from '@expo/vector-icons';
import { useCourseStore } from '../../src/stores/courseStore';
import { useAuthStore } from '../../src/stores/authStore';
import { useOrientation } from '../../src/hooks/useOrientation';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const course = useCourseStore((s) => s.getCourseById(id ?? ''));
  const bookmarks = useCourseStore((s) => s.bookmarks);
  const enrolled = useCourseStore((s) => s.enrolled);
  const toggleBookmark = useCourseStore((s) => s.toggleBookmark);
  const enrollCourse = useCourseStore((s) => s.enrollCourse);
  const loadStats = useAuthStore((s) => s.loadStats);
  const { isLandscape, width, horizontalPadding } = useOrientation();
  const [enrolling, setEnrolling] = useState(false);
  const [enrolledFeedback, setEnrolledFeedback] = useState(false);

  const bookmarked = id ? bookmarks.includes(id) : false;
  const isEnrolledCourse = id ? enrolled.includes(id) : false;

  const handleEnroll = useCallback(async () => {
    if (!id || isEnrolledCourse) return;
    setEnrolling(true);
    await enrollCourse(id);
    await loadStats();
    setEnrolledFeedback(true);
    setEnrolling(false);
    setTimeout(() => setEnrolledFeedback(false), 2000);
  }, [id, isEnrolledCourse, enrollCourse, loadStats]);

  const handleBookmark = useCallback(async () => {
    if (!id) return;
    await toggleBookmark(id);
    await loadStats();
  }, [id, toggleBookmark, loadStats]);

  if (!course) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-slate-500">Course not found</Text>
      </View>
    );
  }

  const heroImage = isLandscape ? (
    <CourseImage
      uri={course.thumbnail}
      courseId={course.id}
      width={Math.min(width * 0.45, 480)}
      height={280}
    />
  ) : (
    <CourseImage uri={course.thumbnail} courseId={course.id} width={width} height={224} />
  );

  const details = (
    <View style={{ padding: horizontalPadding, maxWidth: isLandscape ? 640 : undefined, alignSelf: 'center', width: '100%' }}>
      <View className="mb-4 flex-row items-center">
        <Image
          source={{ uri: course.instructorAvatar }}
          style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12, backgroundColor: '#f1f5f9' }}
        />
        <View className="flex-1">
          <Text className="text-sm text-slate-500">Instructor</Text>
          <Text className="font-semibold text-slate-900">{course.instructorName}</Text>
        </View>
        <Pressable onPress={handleBookmark} hitSlop={12}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={28}
            color={bookmarked ? '#4f46e5' : '#94a3b8'}
          />
        </Pressable>
      </View>

      <Text className="mb-2 text-2xl font-bold text-slate-900">{course.title}</Text>
      <View className="mb-4 flex-row flex-wrap gap-3">
        <Badge icon="star" label={course.rating.toFixed(1)} />
        <Badge icon="pricetag" label={`$${course.price}`} />
        <Badge icon="folder" label={course.category} />
      </View>

      <Text className="mb-6 leading-6 text-slate-600">{course.description}</Text>

      <Pressable
        onPress={handleEnroll}
            disabled={isEnrolledCourse || enrolling}
            className={`mb-3 rounded-xl py-4 ${
              isEnrolledCourse || enrolledFeedback ? 'bg-green-600' : 'bg-primary-600 active:opacity-80'
        }`}
      >
        {enrolling ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">
            {isEnrolledCourse || enrolledFeedback ? '✓ Enrolled Successfully' : 'Enroll Now'}
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => router.push(`/webview/${course.id}`)}
        className="flex-row items-center justify-center rounded-xl border border-primary-200 bg-primary-50 py-4"
      >
        <Ionicons name="globe-outline" size={20} color="#4f46e5" />
        <Text className="ml-2 font-semibold text-primary-600">View Course Content</Text>
      </Pressable>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: course.title }} />
      {isLandscape ? (
        <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#f8fafc' }}>
          <View style={{ width: Math.min(width * 0.45, 480) }}>{heroImage}</View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 16 }}>
            {details}
          </ScrollView>
        </View>
      ) : (
        <ScrollView className="flex-1 bg-slate-50">
          {heroImage}
          {details}
        </ScrollView>
      )}
    </>
  );
}

function Badge({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View className="flex-row items-center rounded-full bg-slate-100 px-3 py-1">
      <Ionicons name={icon} size={14} color="#64748b" />
      <Text className="ml-1 text-xs text-slate-600">{label}</Text>
    </View>
  );
}
