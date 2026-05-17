import { useMemo, useRef, useState } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useCourseStore } from '../../src/stores/courseStore';
import { useAuthStore } from '../../src/stores/authStore';
import { buildCourseHtml } from '../../src/assets/course-template';

export default function WebViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const course = useCourseStore((s) => s.getCourseById(id ?? ''));
  const isEnrolled = useCourseStore((s) => (id ? s.isEnrolled(id) : false));
  const user = useAuthStore((s) => s.user);
  const webViewRef = useRef<WebView>(null);
  const [loadError, setLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const nativeHeaders = useMemo(
    () => ({
      'X-Course-Id': id ?? '',
      'X-User-Id': user?._id ?? '',
      'X-Auth-Token': 'present',
    }),
    [id, user],
  );

  const html = useMemo(() => {
    if (!course) return '';
    return buildCourseHtml(course, isEnrolled);
  }, [course, isEnrolled]);

  const injectedJavaScript = `
    window.__NATIVE_HEADERS__ = ${JSON.stringify(nativeHeaders)};
    true;
  `;

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as { type: string };
      if (data.type === 'READY') {
        setIsLoading(false);
      }
    } catch {}
  };

  if (!course) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-slate-500">Course not found</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <>
        <Stack.Screen options={{ title: 'Course Content' }} />
        <View className="flex-1 items-center justify-center bg-slate-50 px-6">
          <Text className="mb-2 text-lg font-semibold text-slate-800">
            Failed to load content
          </Text>
          <Text className="mb-6 text-center text-slate-500">
            The course viewer could not load. Check your connection and try again.
          </Text>
          <Pressable
            onPress={() => {
              setLoadError(false);
              setIsLoading(true);
              webViewRef.current?.reload();
            }}
            className="rounded-xl bg-primary-600 px-6 py-3"
          >
            <Text className="font-semibold text-white">Retry</Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: course.title }} />
      <View className="flex-1">
        {isLoading && (
          <View className="absolute inset-0 z-10 items-center justify-center bg-white">
            <ActivityIndicator size="large" color="#4f46e5" />
          </View>
        )}
        <WebView
          ref={webViewRef}
          source={{ html, baseUrl: 'https://mini-lms.local' }}
          injectedJavaScriptBeforeContentLoaded={injectedJavaScript}
          onMessage={handleMessage}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => setLoadError(true)}
          onHttpError={() => setLoadError(true)}
          startInLoadingState
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          style={{ flex: 1 }}
        />
      </View>
    </>
  );
}
