import { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageResizeMode,
  type StyleProp,
  type ImageStyle,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getDemoImage } from '../lib/demoImages';
import { useTheme } from '../theme';

interface GarmentImageProps {
  uri: string;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  accessibilityLabel?: string;
}

export function GarmentImage({ uri, style, resizeMode = 'cover', accessibilityLabel }: GarmentImageProps) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  if (failed || !uri) {
    return (
      <View
        style={[
          styles.fallback,
          { backgroundColor: colors.secondaryBg },
          style as StyleProp<ViewStyle>,
        ]}
      >
        <Ionicons name="shirt-outline" size={30} color={colors.textMuted} />
      </View>
    );
  }

  const demo = getDemoImage(uri);
  const source = demo ?? { uri };
  return (
    <Image
      source={source}
      style={[{ backgroundColor: colors.secondaryBg }, style]}
      resizeMode={resizeMode}
      accessibilityLabel={accessibilityLabel}
      onError={() => setFailed(true)}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
