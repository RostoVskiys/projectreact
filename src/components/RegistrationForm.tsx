import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native'
import type {
  NewUser,
  RegistrationErrors,
  RegistrationValues,
} from '../types'
import { validateRegistration } from '../validation'

type InputFieldProps = {
  label: string
  value: string
  placeholder: string
  onChangeText: (value: string) => void
  error?: string
  secureTextEntry?: boolean
  keyboardType?: TextInputProps['keyboardType']
  autoCapitalize?: TextInputProps['autoCapitalize']
}

type RegistrationFormProps = {
  onRegister: (user: NewUser) => void
}

function InputField({
  label,
  value,
  placeholder,
  onChangeText,
  error,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
}: InputFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        value={value}
        placeholder={placeholder}
        placeholderTextColor="#a2aaa6"
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

export default function RegistrationForm({
  onRegister,
}: RegistrationFormProps) {
  const [values, setValues] = useState<RegistrationValues>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<
    RegistrationErrors
  >({})

  function changeField(name: keyof RegistrationValues, value: string) {
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  function handleRegister() {
    const newErrors = validateRegistration(values)

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onRegister({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    })

    setValues({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    })
    setErrors({})
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Регистрация</Text>
      <Text style={styles.description}>
        Заполните данные для создания аккаунта
      </Text>

      <InputField
        label="ФИО"
        value={values.fullName}
        placeholder="Например, Иванов Иван Иванович"
        onChangeText={(value) => changeField('fullName', value)}
        error={errors.fullName}
        autoCapitalize="words"
      />
      <InputField
        label="Электронная почта"
        value={values.email}
        placeholder="name@example.com"
        onChangeText={(value) => changeField('email', value)}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <InputField
        label="Номер телефона"
        value={values.phone}
        placeholder="+380 00 000 00 00"
        onChangeText={(value) => changeField('phone', value)}
        error={errors.phone}
        keyboardType="phone-pad"
      />
      <InputField
        label="Пароль"
        value={values.password}
        placeholder="Не менее 6 символов"
        onChangeText={(value) => changeField('password', value)}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
      />
      <InputField
        label="Повторите пароль"
        value={values.confirmPassword}
        placeholder="Введите пароль ещё раз"
        onChangeText={(value) => changeField('confirmPassword', value)}
        error={errors.confirmPassword}
        secureTextEntry
        autoCapitalize="none"
      />

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed ? styles.buttonPressed : null,
        ]}
        onPress={handleRegister}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Зарегистрироваться</Text>
      </Pressable>
      <Text style={styles.footnote}>
        Создавая аккаунт, вы сможете быстрее оформлять заказы.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    padding: 22,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: '#fff',
  },
  heading: {
    color: '#303936',
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
    marginTop: 5,
    marginBottom: 20,
    color: '#7b8580',
    fontSize: 13,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    color: '#39413e',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#dfe5e1',
    borderRadius: 8,
    backgroundColor: '#fff',
    color: '#333c38',
    fontSize: 14,
  },
  inputError: {
    borderColor: '#c9373c',
  },
  error: {
    marginTop: 5,
    color: '#bd3038',
    fontSize: 12,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    borderRadius: 9,
    backgroundColor: '#c9373c',
  },
  buttonPressed: {
    backgroundColor: '#ad2e34',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  footnote: {
    marginTop: 11,
    color: '#8a938f',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
})
