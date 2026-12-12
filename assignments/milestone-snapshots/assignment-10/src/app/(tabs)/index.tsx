import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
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

import CatalogImage from '@/components/CatalogImage';
import CategoryCard from '@/components/CategoryCard';
import { Colors, TilePastels } from '@/constants/colors';
import { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// Shape of a row as the Data API returns it (bigint id arrives as a number).
type CategoryRow = { id: number; name: string; image: string };

// Promotional banners are UI copy only. Each one links to a category by NAME,
// and only works once that category has been loaded from Supabase.
type Banner = { title: string; subtitle: string; categoryName: string; bg: string; fg: string };
const BANNERS: Banner[] = [
  {
    title: 'Mid-sem survival kit',
    subtitle: 'Pens, highlighters & notebooks',
    categoryName: 'Stationery',
    bg: '#4A1A8C',
    fg: '#FFFFFF',
  },
  {
    title: 'Late-night cravings?',
    subtitle: 'Noodles, chikki & cold coffee',
    categoryName: 'Snacks & Drinks',
    bg: '#FFCB45',
    fg: '#1C1C28',
  },
  {
    title: 'Stay hydrated in labs',
    subtitle: 'Steel bottles & flasks',
    categoryName: 'Bottles & Flasks',
    bg: '#0C831F',
    fg: '#FFFFFF',
  },
];

const QUICK_FACTS = [
  { value: '12 min', label: 'Hostel pickup' },
  { value: '₹30+', label: 'Student prices' },
  { value: '7 days', label: 'Open weekly' },
];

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

  const openCategory = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled">
        {/* 0 — Header: brand, pickup promise, campus location */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.pickupTitle}>Pickup in 12 minutes</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>CS</Text>
            </View>
          </View>

          <View style={styles.locationRow}>
            <Text style={styles.locationText} numberOfLines={1}>
              📍 Hostel Block C · Riverside Campus
            </Text>
            <View style={styles.openChip}>
              <Text style={styles.openChipText}>● Open till 10 PM</Text>
            </View>
          </View>
        </View>

        {/* 1 — Sticky search bar (controlled input) */}
        <View style={styles.searchArea}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search pens, snacks, bottles, lab gear…"
              placeholderTextColor={Colors.faint}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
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

        {/* 2 — Body */}
        <View style={styles.body}>
          {/* Promo banners */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bannerRow}>
            {BANNERS.map((banner) => {
              const linked = categories.find((c) => c.name === banner.categoryName);
              return (
                <Pressable
                  key={banner.title}
                  style={({ pressed }) => [
                    styles.banner,
                    { backgroundColor: banner.bg },
                    pressed && styles.pressed,
                  ]}
                  onPress={() => linked && openCategory(linked)}
                  disabled={!linked}
                  accessibilityRole="button"
                  accessibilityLabel={`${banner.title}: ${banner.subtitle}`}>
                  <View style={styles.bannerText}>
                    <Text style={[styles.bannerTitle, { color: banner.fg }]}>{banner.title}</Text>
                    <Text style={[styles.bannerSubtitle, { color: banner.fg }]}>
                      {banner.subtitle}
                    </Text>
                    <View style={styles.bannerCta}>
                      <Text style={styles.bannerCtaText}>Shop now ›</Text>
                    </View>
                  </View>
                  {linked && (
                    <CatalogImage
                      uri={linked.image}
                      label={`${linked.name} banner image`}
                      fallbackText={linked.name}
                      style={styles.bannerImage}
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Category section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop by Category</Text>
              {!isLoading && !errorMessage && categories.length > 0 && (
                <Text style={styles.sectionCount}>{categories.length} categories</Text>
              )}
            </View>
            <Text style={styles.sectionIntro}>
              Everything for lectures, labs and late-night study sessions — picked up from the
              campus store in minutes.
            </Text>

            {isLoading ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color={Colors.brand} />
                <Text style={styles.stateText}>Loading categories…</Text>
              </View>
            ) : errorMessage ? (
              <View style={[styles.stateBox, styles.errorBox]}>
                <Text style={styles.stateIcon}>⚠️</Text>
                <Text style={styles.stateTitle}>Couldn&apos;t load categories</Text>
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
                <Text style={styles.stateIcon}>🗂️</Text>
                <Text style={styles.stateTitle}>No categories yet</Text>
                <Text style={styles.stateText}>
                  The campus store hasn&apos;t published any categories. Check back soon!
                </Text>
              </View>
            ) : (
              <View style={styles.categoryGrid}>
                {categories.map((category, index) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onPress={openCategory}
                    tint={TilePastels[index % TilePastels.length]}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Quick facts */}
          <View style={styles.factsRow}>
            {QUICK_FACTS.map((fact) => (
              <View key={fact.label} style={styles.factBox}>
                <Text style={styles.factValue}>{fact.value}</Text>
                <Text style={styles.factLabel}>{fact.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>📝 Exam-week tip</Text>
            <Text style={styles.tipText}>
              Blue pens, A4 sheets and highlighters sell out fast before mid-sems. Browse early!
            </Text>
          </View>

          <Text style={styles.footerBig}>Campus essentials,{'\n'}sorted.</Text>
          <Text style={styles.footerSmall}>Made for Riverside Campus students</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.brand },
  scroll: { backgroundColor: Colors.bg },
  scrollContent: { flexGrow: 1, backgroundColor: Colors.bg },
  pressed: { opacity: 0.8 },

  header: { backgroundColor: Colors.brand, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start' },
  headerText: { flex: 1 },
  appName: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.accent,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  pickupTitle: { fontSize: 25, fontWeight: '900', color: Colors.white, marginTop: 2 },
  tagline: { fontSize: 13, color: '#D9CCF2', marginTop: 2 },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  logoText: { fontSize: 15, fontWeight: '900', color: Colors.brand },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  locationText: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.white, marginRight: 8 },
  openChip: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  openChipText: { fontSize: 11, fontWeight: '700', color: '#9BF0AE' },

  searchArea: {
    backgroundColor: Colors.brand,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 6,
    height: 46,
  },
  searchIcon: { fontSize: 15, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14.5, color: Colors.ink, height: '100%', outlineWidth: 0 },
  clearButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.imageBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: { fontSize: 13, fontWeight: '800', color: Colors.muted },
  searchPreview: { marginTop: 8, fontSize: 13, fontWeight: '700', color: Colors.accent },

  body: { paddingTop: 14, paddingBottom: 32 },
  bannerRow: { paddingHorizontal: 16, gap: 12 },
  banner: {
    width: 290,
    height: 132,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bannerText: { flex: 1 },
  bannerTitle: { fontSize: 17, fontWeight: '900' },
  bannerSubtitle: { fontSize: 12.5, marginTop: 4, opacity: 0.9 },
  bannerCta: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  bannerCtaText: { fontSize: 12, fontWeight: '800', color: Colors.ink },
  bannerImage: { width: 96, height: 96, borderRadius: 48, marginLeft: 8 },

  section: { paddingHorizontal: 11, marginTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
  },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: Colors.ink },
  sectionCount: { fontSize: 12, fontWeight: '700', color: Colors.brand },
  sectionIntro: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.muted,
    marginTop: 4,
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap' },

  stateBox: {
    alignItems: 'center',
    padding: 24,
    marginHorizontal: 5,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorBox: { borderColor: '#F3C4C4', backgroundColor: Colors.dangerSoft },
  stateIcon: { fontSize: 30, marginBottom: 4 },
  stateTitle: { fontSize: 16, fontWeight: '800', color: Colors.ink },
  stateText: { fontSize: 13.5, lineHeight: 20, color: Colors.muted, textAlign: 'center', marginTop: 6 },
  retryButton: {
    marginTop: 14,
    backgroundColor: Colors.brand,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: { color: Colors.white, fontWeight: '800' },

  factsRow: { flexDirection: 'row', paddingHorizontal: 12, marginTop: 18 },
  factBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  factValue: { fontSize: 16, fontWeight: '900', color: Colors.brand },
  factLabel: { fontSize: 11, color: Colors.muted, marginTop: 2 },

  tipCard: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.accentSoft,
  },
  tipTitle: { fontSize: 14, fontWeight: '800', color: Colors.ink },
  tipText: { fontSize: 13, lineHeight: 19, color: Colors.ink, marginTop: 4 },

  footerBig: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '900',
    color: '#D5D8E2',
    marginTop: 28,
    paddingHorizontal: 16,
  },
  footerSmall: { fontSize: 12, color: Colors.faint, marginTop: 6, paddingHorizontal: 16 },
});
