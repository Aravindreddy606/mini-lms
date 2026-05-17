import { useCallback, useEffect, useMemo } from 'react';
import { View, TextInput, RefreshControl, Pressable } from 'react-native';
import { LegendList } from '@legendapp/list';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCourseStore } from '../../src/stores/courseStore';
import { useAuthStore } from '../../src/stores/authStore';
import { CourseCard } from '../../src/components/CourseCard';
import { ErrorView } from '../../src/components/ErrorView';
import { LoadingScreen } from '../../src/components/LoadingScreen';
import { OfflineBanner } from '../../src/components/OfflineBanner';
import { Screen } from '../../src/components/Screen';
import { useNetwork } from '../../src/hooks/useNetwork';
import { useOrientation } from '../../src/hooks/useOrientation';
import { filterCourses } from '../../src/utils/courseMapper';
import type { Course } from '../../src/types';

export default function CoursesScreen() {
  const courses = useCourseStore((s) => s.courses);
  const bookmarks = useCourseStore((s) => s.bookmarks);
  const isLoading = useCourseStore((s) => s.isLoading);
  const isRefreshing = useCourseStore((s) => s.isRefreshing);
  const error = useCourseStore((s) => s.error);
  const searchQuery = useCourseStore((s) => s.searchQuery);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const refreshCourses = useCourseStore((s) => s.refreshCourses);
  const toggleBookmark = useCourseStore((s) => s.toggleBookmark);
  const setSearchQuery = useCourseStore((s) => s.setSearchQuery);
  const hydrate = useCourseStore((s) => s.hydrate);
  const loadStats = useAuthStore((s) => s.loadStats);
  const { isConnected } = useNetwork();
  const { listColumns, horizontalPadding, isLandscape } = useOrientation();
  const isGrid = listColumns > 1;

  useEffect(() => {
    hydrate().then(() => fetchCourses());
  }, [hydrate, fetchCourses]);

  const filteredCourses = useMemo(
    () => filterCourses(courses, searchQuery),
    [courses, searchQuery],
  );

  const handleRefresh = useCallback(async () => {
    if (!isConnected) return;
    await refreshCourses();
  }, [isConnected, refreshCourses]);

  const handleToggleBookmark = useCallback(
    async (courseId: string) => {
      await toggleBookmark(courseId);
      await loadStats();
    },
    [toggleBookmark, loadStats],
  );

  const renderItem = useCallback(
    ({ item }: { item: Course }) => (
      <CourseCard
        course={item}
        isBookmarked={bookmarks.includes(item.id)}
        onPress={() => router.push(`/course/${item.id}`)}
        onToggleBookmark={() => handleToggleBookmark(item.id)}
        compact={isGrid}
      />
    ),
    [bookmarks, handleToggleBookmark, isGrid],
  );

  const keyExtractor = useCallback((item: Course) => item.id, []);

  if (isLoading && courses.length === 0) {
    return <LoadingScreen message="Loading courses..." />;
  }

  if (error && courses.length === 0) {
    return (
      <Screen>
        <OfflineBanner visible={!isConnected} />
        <ErrorView message={error} onRetry={fetchCourses} isRetrying={isLoading} />
      </Screen>
    );
  }

  return (
    <Screen edges={['left', 'right']}>
      <OfflineBanner visible={!isConnected} />
      <View
        style={{
          marginHorizontal: horizontalPadding,
          marginBottom: 12,
          marginTop: 8,
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#e2e8f0',
          backgroundColor: '#fff',
          paddingHorizontal: 12,
          maxWidth: isLandscape ? 720 : undefined,
          alignSelf: isLandscape ? 'center' : 'stretch',
          width: isLandscape ? '100%' : undefined,
        }}
      >
        <Ionicons name="search" size={20} color="#94a3b8" />
        <TextInput
          style={{ marginLeft: 8, flex: 1, paddingVertical: 12, color: '#0f172a' }}
          placeholder="Search courses, instructors..."
          placeholderTextColor="#94a3b8"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery('')}
            hitSlop={8}
            accessibilityLabel="Clear search"
            style={{
              marginLeft: 4,
              padding: 4,
              borderRadius: 12,
              backgroundColor: '#f1f5f9',
            }}
          >
            <Ionicons name="close-circle" size={20} color="#94a3b8" />
          </Pressable>
        )}
      </View>

      <LegendList
        data={filteredCourses}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        extraData={bookmarks}
        numColumns={listColumns}
        key={`courses-${listColumns}`}
        estimatedItemSize={isGrid ? 100 : 120}
        recycleItems
        columnWrapperStyle={isGrid ? { gap: 8 } : undefined}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#4f46e5"
            colors={['#4f46e5']}
          />
        }
        contentContainerStyle={{
          paddingBottom: 24,
          paddingHorizontal: isGrid ? horizontalPadding - 8 : 0,
          maxWidth: isLandscape ? 900 : undefined,
          alignSelf: isLandscape ? 'center' : 'stretch',
          width: isLandscape ? '100%' : undefined,
        }}
        ListEmptyComponent={
          <View className="items-center py-12">
            <ErrorView
              message={
                searchQuery
                  ? 'No courses match your search'
                  : 'No courses available'
              }
              onRetry={isConnected ? fetchCourses : undefined}
            />
          </View>
        }
      />
    </Screen>
  );
}
