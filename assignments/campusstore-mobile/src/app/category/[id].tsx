import { Href, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CatalogImage from '@/components/CatalogImage';
import ProductCard from '@/components/ProductCard';
import { Colors } from '@/constants/colors';
import { Category } from '@/types/category';
import { Product } from '@/types/product';
import { showAlert } from '@/utils/show-alert';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// Rows exactly as the Data API returns them (bigint → number, numeric → number or string).
type CategoryRow = { id: number; name: string; image: string };
type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string;
  price: number | string;
};

// Layout-only filler that keeps the last card half-width when the count is odd.
// It is never stored anywhere and never counted as a product.
type GridItem = Product | { id: '__spacer'; spacer: true };

// The outcome of one fetch, tagged with the request it belongs to.
type LoadResult =
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'not-found' }
  | {
      key: string;
      status: 'ready';
      category: Category;
      products: Product[];
      allCategories: Category[];
    };

const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image,
});

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [result, setResult] = useState<LoadResult | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  // Category ids are positive integers; anything else can never match a row.
  const isValidId = !!id && /^\d+$/.test(id);
  // Identifies the request for the CURRENT route id. A result with a different key
  // belongs to a previously opened category, so it is treated as stale (→ loading).
  const requestKey = `${id}#${reloadCount}`;

  useEffect(() => {
    if (!supabase || !isValidId) return; // handled directly in render below
    const client = supabase;
    let isActive = true; // guards against a slow response for a previous id
    const key = `${id}#${reloadCount}`;
    const categoryId = Number(id);

    async function loadCategory() {
      try {
        // Independent requests → run them in parallel.
        const [categoryResult, productsResult, allCategoriesResult] = await Promise.all([
          client.from('category').select('id, name, image').eq('id', categoryId).maybeSingle(),
          client
            .from('products')
            .select('id, name, image, category_id, quantity, price')
            .eq('category_id', categoryId) // filtered on the server, not in the app
            .order('id', { ascending: true }),
          // Feeds the category chips row at the top of the screen.
          client.from('category').select('id, name, image').order('id', { ascending: true }),
        ]);

        if (!isActive) return;

        const requestError =
          categoryResult.error ?? productsResult.error ?? allCategoriesResult.error;
        if (requestError) {
          setResult({ key, status: 'error', message: requestError.message });
          return;
        }

        const categoryRow = categoryResult.data as CategoryRow | null;
        if (!categoryRow) {
          setResult({ key, status: 'not-found' });
          return;
        }

        const productRows = (productsResult.data ?? []) as ProductRow[];
        const allRows = (allCategoriesResult.data ?? []) as CategoryRow[];
        setResult({
          key,
          status: 'ready',
          category: toCategory(categoryRow),
          allCategories: allRows.map(toCategory),
          products: productRows.map((row) => ({
            id: String(row.id),
            name: row.name,
            image: row.image,
            category_id: String(row.category_id),
            quantity: row.quantity,
            price: Number(row.price),
          })),
        });
      } catch (err) {
        if (!isActive) return;
        const message = err instanceof Error ? err.message : 'Network request failed.';
        setResult({ key, status: 'error', message });
      }
    }

    loadCategory();

    return () => {
      isActive = false;
    };
  }, [id, isValidId, reloadCount]); // fetch again whenever the route id changes

  // Derive what to show. Stale results (another id) are never rendered.
  const current = result?.key === requestKey ? result : null;
  const status = !supabase
    ? 'error'
    : !isValidId
      ? 'not-found'
      : (current?.status ?? 'loading');
  const errorMessage = !supabase
    ? supabaseConfigError
    : current?.status === 'error'
      ? current.message
      : null;
  const category = current?.status === 'ready' ? current.category : null;
  const products = current?.status === 'ready' ? current.products : [];
  const allCategories = current?.status === 'ready' ? current.allCategories : [];

  const goHome = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/' as Href);
  };

  const handleAdd = (product: Product) => {
    showAlert('Cart coming soon', `${product.name} can't be added yet — the cart is coming soon!`);
  };

  if (status === 'loading') {
    return (
      <>
        <Stack.Screen options={{ title: 'Loading…' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.brand} />
          <Text style={styles.stateText}>Loading products…</Text>
        </View>
      </>
    );
  }

  if (status === 'error') {
    return (
      <>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <View style={[styles.stateBadge, { backgroundColor: Colors.dangerSoft }]}>
            <Text style={styles.stateIcon}>⚠️</Text>
          </View>
          <Text style={styles.stateTitle}>Couldn&apos;t load this category</Text>
          <Text style={styles.stateText}>{errorMessage}</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => setReloadCount((count) => count + 1)}
            accessibilityRole="button">
            <Text style={styles.primaryButtonText}>Try again</Text>
          </Pressable>
        </View>
      </>
    );
  }

  if (status === 'not-found' || !category) {
    return (
      <>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <View style={[styles.stateBadge, { backgroundColor: Colors.brandSoft }]}>
            <Text style={styles.stateIcon}>🔍</Text>
          </View>
          <Text style={[styles.stateTitle, { color: Colors.danger }]}>Category not found</Text>
          <Text style={styles.stateText}>
            We couldn&apos;t find a category with ID “{id ?? 'unknown'}”. Go back and pick one from
            the Home screen.
          </Text>
          <Pressable style={styles.primaryButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </>
    );
  }

  const gridData: GridItem[] =
    products.length % 2 === 1 ? [...products, { id: '__spacer', spacer: true }] : products;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category.name }} />

      <FlatList
        data={gridData}
        renderItem={({ item }) =>
          'spacer' in item ? (
            <View style={styles.cell} /> // empty layout cell — not a product
          ) : (
            <View style={styles.cell}>
              <ProductCard product={item} onAdd={handleAdd} />
            </View>
          )
        }
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {/* Category chips — switch category without going back to Home */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}>
              {allCategories.map((item) => {
                const selected = item.id === category.id;
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.chip, selected && styles.chipSelected]}
                    onPress={() => !selected && router.setParams({ id: item.id })}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Show ${item.name}`}>
                    <CatalogImage
                      uri={item.image}
                      label={`${item.name} icon`}
                      fallbackText={item.name}
                      style={styles.chipImage}
                    />
                    <Text
                      style={[styles.chipText, selected && styles.chipTextSelected]}
                      numberOfLines={1}>
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <Text style={styles.title}>{category.name}</Text>
                <Text style={styles.meta}>
                  {products.length} {products.length === 1 ? 'item' : 'items'} on the shelf
                </Text>
              </View>
              <View style={styles.pickupPill}>
                <Text style={styles.pickupText}>⚡ 12 min pickup</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          // Valid category that simply has no products yet (different from "not found").
          <View style={styles.emptyBox}>
            <Text style={styles.stateIcon}>📦</Text>
            <Text style={styles.stateTitle}>No products here yet</Text>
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
  safeArea: { flex: 1, backgroundColor: Colors.bg },
  listContent: { paddingHorizontal: 12, paddingBottom: 24, flexGrow: 1 },
  row: { gap: 10 },
  cell: { flex: 1, marginBottom: 10 },

  chipRow: { paddingVertical: 12, gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingLeft: 4,
    paddingRight: 12,
    paddingVertical: 4,
  },
  chipSelected: { backgroundColor: Colors.brandSoft, borderColor: Colors.brand },
  chipImage: { width: 28, height: 28, borderRadius: 14 },
  chipText: { fontSize: 13, fontWeight: '700', color: Colors.muted, marginLeft: 6, maxWidth: 140 },
  chipTextSelected: { color: Colors.brand },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  titleText: { flex: 1 },
  title: { fontSize: 21, fontWeight: '900', color: Colors.ink },
  meta: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  pickupPill: {
    backgroundColor: Colors.greenSoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pickupText: { fontSize: 12, fontWeight: '800', color: Colors.green },

  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: Colors.bg,
  },
  stateBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateIcon: { fontSize: 34 },
  stateTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.ink,
    marginTop: 12,
    textAlign: 'center',
  },
  stateText: {
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 28,
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: Colors.brand,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButtonText: { color: Colors.white, fontWeight: '800', fontSize: 15 },
});
