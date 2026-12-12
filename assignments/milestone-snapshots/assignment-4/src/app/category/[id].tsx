import { Href, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ProductCard from '@/components/ProductCard';
import { Colors } from '@/constants/colors';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';
import { showAlert } from '@/utils/show-alert';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // find → one category (or undefined); filter → every product linked to that category
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const goHome = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/' as Href);
  };

  const handleAdd = (product: Product) => {
    showAlert('Cart coming soon', `${product.name} can't be added yet — the cart is coming soon!`);
  };

  return (
    <>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <Image
              source={{ uri: category.image }}
              style={styles.thumb}
              accessibilityLabel={`${category.name} image`}
            />
            <View style={styles.headerText}>
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on the
                shelf
              </Text>
            </View>
          </View>

          <View style={styles.grid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard product={product} onAdd={handleAdd} />
              </View>
            ))}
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
  content: { padding: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  thumb: { width: 64, height: 64, borderRadius: 14, backgroundColor: Colors.mustardSoft },
  headerText: { flex: 1, marginLeft: 12 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.ink },
  meta: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { width: '48%', marginBottom: 14 },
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
