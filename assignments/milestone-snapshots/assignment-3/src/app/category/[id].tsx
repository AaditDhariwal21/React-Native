import { Href, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);

  const goHome = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/' as Href);
  };

  return (
    <>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Image
            source={{ uri: category.image }}
            style={styles.banner}
            accessibilityLabel={`${category.name} banner`}
          />
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.meta}>Category ID: {category.id}</Text>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderText}>
              The {category.name} shelf is being stocked. Product listings arrive in the next
              update.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🔍</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID “{id ?? 'unknown'}”. Go back and pick one from
            the Home screen.
          </Text>
          <Pressable style={styles.homeButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20 },
  banner: {
    width: '100%',
    height: 160,
    borderRadius: 18,
    backgroundColor: Colors.mustardSoft,
  },
  title: { fontSize: 26, fontWeight: '800', color: Colors.ink, marginTop: 16 },
  meta: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  placeholderCard: {
    marginTop: 20,
    padding: 18,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  placeholderTitle: { fontSize: 17, fontWeight: '700', color: Colors.navy },
  placeholderText: { fontSize: 14, lineHeight: 20, color: Colors.muted, marginTop: 6 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  notFoundIcon: { fontSize: 44 },
  notFoundTitle: { fontSize: 22, fontWeight: '800', color: Colors.danger, marginTop: 12 },
  notFoundText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  homeButton: {
    marginTop: 20,
    backgroundColor: Colors.navy,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },
  homeButtonText: { color: Colors.white, fontWeight: '700', fontSize: 15 },
});
