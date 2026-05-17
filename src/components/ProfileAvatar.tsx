import { View, Image, type ImageStyle, type StyleProp } from 'react-native';

interface ProfileAvatarProps {
  uri?: string | null;
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function ProfileAvatar({ uri, size = 96, style }: ProfileAvatarProps) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (!uri) {
    return (
      <View
        style={[
          dimension,
          { backgroundColor: '#c7d2fe', borderWidth: 4, borderColor: '#fff' },
        ]}
      />
    );
  }

  return (
    <Image
      key={uri}
      source={{ uri }}
      style={[
        dimension,
        { borderWidth: 4, borderColor: '#fff' },
        style,
      ]}
      resizeMode="cover"
    />
  );
}
