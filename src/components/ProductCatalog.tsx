import { StyleSheet, Text, View } from 'react-native'
import type { User } from '../types'
import ProductCard from './ProductCard'

type ProductCatalogProps = {
  user: User | null
}

const products = [
  {
    id: 1,
    name: 'Кобзар',
    description: 'Сборник произведений Тараса Шевченко',
    price: 320,
  },
  {
    id: 2,
    name: 'Лесная песня',
    description: 'Драма-феерия Леси Украинки',
    price: 280,
  },
  {
    id: 3,
    name: 'Сказки на ночь',
    description: 'Иллюстрированный сборник сказок для детей',
    price: 410,
  },
]

export default function ProductCatalog({ user }: ProductCatalogProps) {
  return (
    <View style={styles.container}>
      {user ? (
        <View style={styles.userInfo}>
          <Text style={styles.signedIn}>Вы вошли как:</Text>
          <Text style={styles.userName}>{user.fullName}</Text>
        </View>
      ) : null}

      <Text style={styles.heading}>Каталог книг</Text>
      <Text style={styles.description}>
        Выберите книгу издательства «Ранок»
      </Text>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 22,
    padding: 18,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  userInfo: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#edf0ee',
  },
  signedIn: {
    color: '#717b76',
    fontSize: 13,
  },
  userName: {
    marginTop: 3,
    color: '#303936',
    fontSize: 16,
    fontWeight: '700',
  },
  heading: {
    marginTop: 18,
    color: '#303936',
    fontSize: 22,
    fontWeight: '700',
  },
  description: {
    marginTop: 5,
    color: '#717b76',
    fontSize: 13,
  },
})
