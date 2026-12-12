import { Pressable, StyleSheet, Text, View } from 'react-native';

import CatalogImage from '@/components/CatalogImage';
import { Colors } from '@/constants/colors';
import { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        <CatalogImage
          uri={product.image}
          label={`${product.name} photo`}
          fallbackText={product.name}
          style={styles.image}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.timePill}>
          <Text style={styles.timeText}>⏱ READY IN 12 MIN</Text>
        </View>

        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity} numberOfLines={1}>
          {product.quantity}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addText}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  imageWrap: { padding: 8, backgroundColor: Colors.card },
  image: { width: '100%', aspectRatio: 1, borderRadius: 12, backgroundColor: Colors.imageBg },
  body: { paddingHorizontal: 10, paddingBottom: 10, flex: 1 },
  timePill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.imageBg,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  timeText: { fontSize: 9, fontWeight: '800', color: Colors.muted, letterSpacing: 0.3 },
  name: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.ink,
    marginTop: 6,
    lineHeight: 18,
    minHeight: 36,
  },
  quantity: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: { fontSize: 15, fontWeight: '800', color: Colors.ink },
  addButton: {
    minWidth: 64,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.green,
    backgroundColor: Colors.greenSoft,
    paddingVertical: 6,
    borderRadius: 9,
  },
  addPressed: { opacity: 0.7 },
  addText: { fontSize: 13, fontWeight: '800', color: Colors.green, letterSpacing: 0.5 },
});
