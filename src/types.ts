export type User = {
  id: number
  fullName: string
  email: string
  phone: string
}

export type NewUser = Omit<User, 'id'>

export type Product = {
  id: number
  name: string
  description: string
  price: number
}

export type RegistrationValues = {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
}

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>
