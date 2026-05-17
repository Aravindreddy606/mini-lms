import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOrientation } from '../hooks/useOrientation';

interface ScreenProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
}

export function Screen({ children, style, edges = ['top', 'left', 'right'] }: ScreenProps) {
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: '#f8fafc' }, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

interface SplitLayoutProps {
  header: ReactNode;
  body: ReactNode;
}

export function LandscapeSplit({ header, body }: SplitLayoutProps) {
  const { isLandscape } = useOrientation();

  if (!isLandscape) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        {body}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      <View style={{ width: '42%', maxWidth: 420 }}>{header}</View>
      <View style={{ flex: 1 }}>{body}</View>
    </View>
  );
}
