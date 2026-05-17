import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export function useOrientation() {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isLandscape = width > height;
    const isTablet = Math.min(width, height) >= 600;
    const listColumns = isTablet && isLandscape ? 3 : isLandscape ? 2 : 1;
    const contentMaxWidth = isLandscape ? Math.min(560, width * 0.55) : width;

    return {
      width,
      height,
      isLandscape,
      isTablet,
      listColumns,
      contentMaxWidth,
      horizontalPadding: isLandscape ? 24 : 16,
    };
  }, [width, height]);
}
