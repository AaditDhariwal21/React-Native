import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import { Colors } from '@/constants/colors';
import { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// Shape of a row as the Data API returns it (bigint id arrives as a number).
type CategoryRow = { id: number; name: string; image: string };

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0); // bumped by "Try again"

  useEffect(() => {
    let isActive = true; // becomes false on cleanup → ignore late responses

    async function loadCategories() {
      setIsLoading(true);
      setErrorMessage(null);

      if (!supabase) {
        setErrorMessage(supabaseConfigError);
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('category')
          .select('id, name, image')
          .order('id', { ascending: true });

        if (!isActive) return;

        if (error) {
          setErrorMessage(error.message);
          setCategories([]);
        } else {
          const rows = (data ?? []) as CategoryRow[];
          setCategories(
            rows.map((row) => ({ id: String(row.id), name: row.name, image: row.image })),
          );
        }
      } catch (err) {
        if (!isActive) return;
        setErrorMessage(err instanceof Error ? err.message : 'Network request failed.');
        setCategories([]);
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    loadCategories();

    return () => {
      isActive = false;
    };
  }, [reloadCount]);

  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header: brand row + campus location row */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>CS</Text>
            </View>
            <View style={styles.brandTextBlock}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <Text style={styles.locationText}>📍 Riverside Campus · Hostel Block C</Text>
            <View style={styles.openChip}>
              <Text style={styles.openChipText}>Open till 10 PM</Text>
            </View>
          </View>

          {/* Controlled search input */}
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search pens, snacks, bottles, lab gear…"
              placeholderTextColor={Colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <Text style={styles.clearText}>✕</Text>
              </Pressable>
            )}
          </View>

          {trimmedQuery.length > 0 && (
            <Text style={styles.searchPreview}>Searching for: {trimmedQuery}</Text>
          )}
        </View>

        {/* Quick facts strip */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>15 min</Text>
            <Text style={styles.statLabel}>Hostel pickup</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>₹10+</Text>
            <Text style={styles.statLabel}>Student prices</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>7 days</Text>
            <Text style={styles.statLabel}>Open weekly</Text>
          </View>
        </View>

        {/* Category section with a data-driven grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions — from gel pens
            and lab notebooks to instant noodles, steel bottles and desk lamps for your hostel room.
          </Text>

          {isLoading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={Colors.navy} />
              <Text style={styles.stateText}>Loading categories…</Text>
            </View>
          ) : errorMessage ? (
            <View style={[styles.stateBox, styles.errorBox]}>
              <Text style={styles.errorTitle}>Couldn&apos;t load categories</Text>
              <Text style={styles.stateText}>{errorMessage}</Text>
              <Pressable
                style={styles.retryButton}
                onPress={() => setReloadCount((count) => count + 1)}
                accessibilityRole="button">
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.stateBox}>
              <Text style={styles.errorTitle}>No categories yet</Text>
              <Text style={styles.stateText}>
                The campus store hasn&apos;t published any categories. Check back soon!
              </Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Exam-week tip</Text>
          <Text style={styles.noticeText}>
            Blue pens, A4 sheets and highlighters sell out fast before mid-sems. Browse early!
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.navy },
  scrollContent: { backgroundColor: Colors.paper, flexGrow: 1, paddingBottom: 32 },
  header: {
    backgroundColor: Colors.navy,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.mustard,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: { fontSize: 18, fontWeight: '800', color: Colors.navy },
  brandTextBlock: { flex: 1 },
  appName: { fontSize: 26, fontWeight: '800', color: Colors.white },
  tagline: { fontSize: 14, color: Colors.mustardSoft, marginTop: 2 },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  locationText: { flex: 1, fontSize: 13, color: Colors.white, marginRight: 8 },
  openChip: {
    backgroundColor: Colors.teal,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  openChipText: { fontSize: 12, fontWeight: '700', color: Colors.white },
  searchBox: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingRight: 6,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.ink,
    outlineWidth: 0,
  },
  clearButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.mustardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: { fontSize: 14, fontWeight: '800', color: Colors.navy },
  searchPreview: { marginTop: 10, fontSize: 14, fontWeight: '600', color: Colors.mustard },
  stateBox: {
    alignItems: 'center',
    padding: 24,
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorBox: { borderColor: Colors.danger, backgroundColor: '#FFF1EB' },
  stateText: { fontSize: 14, lineHeight: 20, color: Colors.muted, textAlign: 'center', marginTop: 8 },
  errorTitle: { fontSize: 16, fontWeight: '800', color: Colors.navy },
  retryButton: {
    marginTop: 14,
    backgroundColor: Colors.navy,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: { color: Colors.white, fontWeight: '700' },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: { fontSize: 16, fontWeight: '800', color: Colors.navy },
  statLabel: { fontSize: 11, color: Colors.muted, marginTop: 2 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: Colors.ink, marginBottom: 8 },
  sectionIntro: { fontSize: 15, lineHeight: 22, color: Colors.muted, marginBottom: 8 },
  noticeCard: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.mustardSoft,
    borderLeftWidth: 5,
    borderLeftColor: Colors.mustard,
  },
  noticeTitle: { fontSize: 15, fontWeight: '800', color: Colors.navy },
  noticeText: { fontSize: 14, lineHeight: 20, color: Colors.ink, marginTop: 4 },
});
