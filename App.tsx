import { StatusBar } from 'expo-status-bar'
import { useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import RegistrationForm from './src/components/RegistrationForm'
import ProductCatalog from './src/components/ProductCatalog'
import type { NewUser, User } from './src/types'

export default function App() {
  const [users, setUsers] = useState<User[]>([])
  const [activeUser, setActiveUser] = useState<User | null>(null)
  const [showRegistration, setShowRegistration] = useState(false)
  const nextUserId = useRef(1)

  function addUser(user: NewUser) {
    const newUser = {
      ...user,
      id: nextUserId.current++,
    }

    setUsers((currentUsers) => [...currentUsers, newUser])
    setActiveUser(newUser)
    setShowRegistration(false)
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.promoBar}>
            <Text style={styles.promoText}>
              Книжки, з якими приходить свято! Обирай свою ✦
            </Text>
          </View>

          <View style={styles.header}>
            <View>
              <Text style={styles.brandSmall}>ВИДАВНИЦТВО</Text>
              <Text style={styles.brand}>РАНОК</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.headerNote}>Книги для всей семьи</Text>
              <Pressable
                style={({ pressed }) => [
                  styles.profileButton,
                  pressed ? styles.profileButtonPressed : null,
                ]}
                onPress={() => setShowRegistration(!showRegistration)}
                accessibilityRole="button"
                accessibilityLabel={
                  showRegistration ? 'Вернуться к каталогу' : 'Регистрация'
                }
              >
                <View style={styles.personHead} />
                <View style={styles.personBody} />
              </Pressable>
            </View>
          </View>

          {showRegistration ? (
            <>
              <Pressable
                style={styles.backButton}
                onPress={() => setShowRegistration(false)}
                accessibilityRole="button"
              >
                <Text style={styles.backButtonText}>← Назад к каталогу</Text>
              </Pressable>
              <View style={styles.intro}>
                <Text style={styles.introLabel}>МИР КНИГ НАЧИНАЕТСЯ ЗДЕСЬ</Text>
                <Text style={styles.title}>Создайте свой аккаунт</Text>
                <Text style={styles.introText}>
                  Зарегистрируйтесь, чтобы находить любимые книги и
                  возвращаться к ним снова.
                </Text>
              </View>
              <RegistrationForm onRegister={addUser} />
            </>
          ) : (
            <ProductCatalog user={activeUser} />
          )}

          <Text style={styles.footer}>
            <Text style={styles.footerBrand}>РАНОК</Text>
            {' — книги, которые вдохновляют'}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7f5',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  promoBar: {
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#20c977',
  },
  promoText: {
    color: '#173c2a',
    fontSize: 12,
    textAlign: 'center',
  },
  header: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    backgroundColor: '#fff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  brandSmall: {
    color: '#c9373c',
    fontSize: 11,
    letterSpacing: 1.2,
  },
  brand: {
    color: '#c9373c',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
    lineHeight: 30,
  },
  headerNote: {
    flexShrink: 1,
    marginRight: 12,
    color: '#737d78',
    fontSize: 13,
    textAlign: 'right',
  },
  profileButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dfe5e1',
    borderRadius: 21,
    backgroundColor: '#fff',
  },
  profileButtonPressed: {
    backgroundColor: '#eff7f2',
  },
  personHead: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#c9373c',
  },
  personBody: {
    width: 18,
    height: 9,
    marginTop: 2,
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    backgroundColor: '#c9373c',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginHorizontal: 18,
    marginTop: 18,
    paddingVertical: 8,
  },
  backButtonText: {
    color: '#25885a',
    fontSize: 14,
    fontWeight: '600',
  },
  intro: {
    marginHorizontal: 18,
    marginTop: 22,
    padding: 22,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: '#eff7f2',
  },
  introLabel: {
    color: '#25885a',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    marginTop: 10,
    color: '#303936',
    fontSize: 27,
    fontWeight: '700',
  },
  introText: {
    marginTop: 7,
    color: '#717b76',
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    marginTop: 24,
    color: '#818b86',
    fontSize: 12,
    textAlign: 'center',
  },
  footerBrand: {
    color: '#c9373c',
    fontWeight: '800',
  },
})
