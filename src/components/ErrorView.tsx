import { View, Text, Pressable, ActivityIndicator } from 'react-native';

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function ErrorView({ message, onRetry, isRetrying }: ErrorViewProps) {
  return (
    <View className="flex-1 items-center justify-center px-6">
      <Text className="mb-2 text-center text-lg font-semibold text-slate-800">
        Something went wrong
      </Text>
      <Text className="mb-6 text-center text-slate-500">{message}</Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          disabled={isRetrying}
          className="rounded-xl bg-primary-600 px-6 py-3 active:opacity-80"
        >
          {isRetrying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="font-semibold text-white">Try Again</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}
