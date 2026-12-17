import { StyleSheet, Text, View } from 'react-native'
import type { Product } from '../types'

type ProductCardProps = {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <Text style={styles.price}>{product.price} грн</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edf0ee',
    borderRadius: 10,
    backgroundColor: '#fff',
  },
  name: {
    color: '#303936',
    fontSize: 16,
    fontWeight: '700',
  },
  description: {
    marginTop: 6,
    color: '#717b76',
    fontSize: 13,
    lineHeight: 19,
  },
  price: {
    marginTop: 12,
    color: '#c9373c',
    fontSize: 15,
    fontWeight: '700',
  },
})
