import type { RegistrationErrors, RegistrationValues } from './types'

export function validateRegistration(
  values: RegistrationValues,
): RegistrationErrors {
  const errors: RegistrationErrors = {}
  const phoneDigits = values.phone.replace(/\D/g, '')
  const nameParts = values.fullName.trim().split(/\s+/)

  if (!values.fullName.trim()) {
    errors.fullName = 'Введите ФИО.'
  } else if (nameParts.length < 2) {
    errors.fullName = 'Укажите фамилию и имя.'
  } else if (/\d/.test(values.fullName)) {
    errors.fullName = 'ФИО не должно содержать цифры.'
  }

  if (!values.email.trim()) {
    errors.email = 'Введите электронную почту.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = 'Введите корректный адрес электронной почты.'
  }

  if (!values.phone.trim()) {
    errors.phone = 'Введите номер телефона.'
  } else if (
    !/^\+?[\d\s()-]+$/.test(values.phone.trim()) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = 'Введите корректный номер телефона.'
  }

  if (!values.password) {
    errors.password = 'Введите пароль.'
  } else if (values.password.length < 6) {
    errors.password = 'Пароль должен содержать не менее 6 символов.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Повторите пароль.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают.'
  }

  return errors
}
