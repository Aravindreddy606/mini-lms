import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useOrientation } from '../hooks/useOrientation';

interface ResponsiveContainerProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  center?: boolean;
}

export function ResponsiveContainer({
  children,
  style,
  center = true,
}: ResponsiveContainerProps) {
  const { isLandscape, contentMaxWidth, horizontalPadding } = useOrientation();

  return (
    <View
      style={[
        {
          flex: 1,
          width: '100%',
          paddingHorizontal: horizontalPadding,
          ...(center && isLandscape
            ? { alignItems: 'center' as const }
            : undefined),
        },
        style,
      ]}
    >
      <View style={isLandscape && center ? { width: '100%', maxWidth: contentMaxWidth } : { width: '100%' }}>
        {children}
      </View>
    </View>
  );
}
