import { View, Text } from 'react-native';

interface OfflineBannerProps {
  visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
  if (!visible) return null;

  return (
    <View className="bg-amber-500 px-4 py-2">
      <Text className="text-center text-sm font-medium text-white">
        You are offline. Some features may be unavailable.
      </Text>
    </View>
  );
}
