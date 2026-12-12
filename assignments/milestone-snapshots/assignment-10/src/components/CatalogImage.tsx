import { useState } from 'react';
import { Image, ImageStyle, Platform, StyleProp, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

// Wikimedia (where the catalogue photos are hosted) refuses some generic Android
// HTTP clients, and its policy asks apps to identify themselves. Browsers send
// their own User-Agent, so the header is only added on Android / iOS.
const IMAGE_HEADERS =
  Platform.OS === 'web' ? undefined : { 'User-Agent': 'CampusStore/1.0 (Expo React Native student app)' };

type CatalogImageProps = {
  uri: string;
  label: string; // accessibility label, e.g. "Steel Water Bottle photo"
  fallbackText: string; // shown if the image cannot be loaded
  style?: StyleProp<ImageStyle>;
};

export default function CatalogImage({ uri, label, fallbackText, style }: CatalogImageProps) {
  // Remember WHICH uri failed, so a new uri gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (!uri || failedUri === uri) {
    return (
      <View style={[style, styles.fallback]} accessibilityLabel={`${label} (image unavailable)`}>
        <Text style={styles.fallbackLetter}>{fallbackText.charAt(0).toUpperCase()}</Text>
        <Text style={styles.fallbackNote}>Image unavailable</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri, headers: IMAGE_HEADERS }}
      style={style}
      resizeMode="cover"
      accessibilityLabel={label}
      onError={() => setFailedUri(uri)}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brandSoft,
  },
  fallbackLetter: { fontSize: 28, fontWeight: '800', color: Colors.brand },
  fallbackNote: { fontSize: 10, color: Colors.muted, marginTop: 2 },
});
