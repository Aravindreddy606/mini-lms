import { useEffect, useState } from 'react';
import { View, Image } from 'react-native';
import { getCourseThumbnailFallback } from '../utils/courseImage';

interface CourseImageProps {
  uri: string;
  courseId: string;
  width: number;
  height: number;
  borderRadius?: number;
}

export function CourseImage({
  uri,
  courseId,
  width,
  height,
  borderRadius = 0,
}: CourseImageProps) {
  const [sourceUri, setSourceUri] = useState(uri);
  const fallback = getCourseThumbnailFallback(courseId);

  useEffect(() => {
    setSourceUri(uri);
  }, [uri]);

  return (
    <View
      style={{
        width,
        height,
        borderRadius,
        overflow: 'hidden',
        backgroundColor: '#e2e8f0',
      }}
    >
      <Image
        source={{ uri: sourceUri }}
        style={{ width, height }}
        resizeMode="cover"
        onError={() => {
          if (sourceUri !== fallback) {
            setSourceUri(fallback);
          }
        }}
      />
    </View>
  );
}
