import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { Product } from '@/data/products';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        accessibilityLabel={`${product.name} photo`}
      />
      <View style={styles.body}>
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
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: { width: '100%', aspectRatio: 1, backgroundColor: Colors.mustardSoft },
  body: { padding: 12, flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.ink, minHeight: 38, lineHeight: 19 },
  quantity: { fontSize: 12, color: Colors.muted, marginTop: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: { fontSize: 16, fontWeight: '800', color: Colors.navy },
  addButton: {
    borderWidth: 1.5,
    borderColor: Colors.teal,
    backgroundColor: '#E8F5F3',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  addPressed: { opacity: 0.7 },
  addText: { fontSize: 13, fontWeight: '800', color: Colors.teal },
});
