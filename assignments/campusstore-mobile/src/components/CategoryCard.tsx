import { Pressable, StyleSheet, Text, View } from 'react-native';

import CatalogImage from '@/components/CatalogImage';
import { Colors } from '@/constants/colors';
import { Category } from '@/types/category';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
  tint?: string; // pastel tile background
};

// One tile of the 3-column "Shop by Category" grid.
export default function CategoryCard({ category, onPress, tint = Colors.imageBg }: CategoryCardProps) {
  return (
    <View style={styles.cell}>
      <Pressable
        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
        onPress={() => onPress(category)}
        accessibilityRole="button"
        accessibilityLabel={`Browse ${category.name}`}>
        <View style={[styles.imageWrap, { backgroundColor: tint }]}>
          <CatalogImage
            uri={category.image}
            label={`${category.name} category image`}
            fallbackText={category.name}
            style={styles.image}
          />
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {category.name}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { width: '33.333%', padding: 5 },
  tile: { alignItems: 'center' },
  pressed: { opacity: 0.7 },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 18,
    padding: 8,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%', borderRadius: 12 },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.ink,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 17,
    minHeight: 34,
  },
});
