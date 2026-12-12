import { Href, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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

  // Invalid route: no category with this ID exists at all.
  if (!category) {
    return (
      <>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🔍</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.stateText}>
            We couldn&apos;t find a category with ID “{id ?? 'unknown'}”. Go back and pick one from
            the Home screen.
          </Text>
          <Pressable style={styles.homeButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={categoryProducts}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} onAdd={handleAdd} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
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
        }
        ListEmptyComponent={
          // Valid category that simply has no products yet (different from "not found").
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>No products here yet</Text>
            <Text style={styles.stateText}>
              {category.name} is a real category, but its shelf is empty right now. Check back after
              the next restock.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.paper },
  listContent: { padding: 16, flexGrow: 1 },
  row: { justifyContent: 'space-between' },
  cell: { width: '48%', marginBottom: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  thumb: { width: 64, height: 64, borderRadius: 14, backgroundColor: Colors.mustardSoft },
  headerText: { flex: 1, marginLeft: 12 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.ink },
  meta: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  emptyBox: {
    alignItems: 'center',
    padding: 28,
    marginTop: 24,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.mustard,
    backgroundColor: Colors.card,
  },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: Colors.navy, marginTop: 8 },
  stateText: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: Colors.paper,
  },
  notFoundIcon: { fontSize: 44 },
  notFoundTitle: { fontSize: 22, fontWeight: '800', color: Colors.danger, marginTop: 12 },
  homeButton: {
    marginTop: 20,
    backgroundColor: Colors.navy,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },
  homeButtonText: { color: Colors.white, fontWeight: '700', fontSize: 15 },
});
