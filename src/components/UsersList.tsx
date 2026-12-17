import { StyleSheet, Text, View } from 'react-native'
import type { User } from '../types'

type UsersListProps = {
  users: User[]
}

export default function UsersList({ users }: UsersListProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Создано аккаунтов: {users.length}</Text>
      {users.map((user) => (
        <View key={user.id} style={styles.userCard}>
          <Text style={styles.userName}>
            {user.id}. {user.fullName}
          </Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 18,
    padding: 18,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  heading: {
    color: '#303936',
    fontSize: 15,
    fontWeight: '700',
  },
  userCard: {
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: '#edf0ee',
  },
  userName: {
    color: '#39413e',
    fontSize: 14,
    fontWeight: '600',
  },
  email: {
    marginTop: 3,
    color: '#7b8580',
    fontSize: 12,
  },
})
