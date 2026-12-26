import { createSlice } from '@reduxjs/toolkit'
import { BOOKS_PER_PAGE, getPageCount } from '../utils/pagination'

function readSavedBooks() {
  try {
    const savedBooks = window.localStorage.getItem('ranok-books')
    const books = savedBooks ? JSON.parse(savedBooks) : []

    if (!Array.isArray(books)) {
      throw new TypeError('Saved books must be an array.')
    }

    return { books, error: '' }
  } catch (error) {
    console.error('Не удалось загрузить каталог из localStorage.', error)
    return {
      books: [],
      error: 'Не удалось загрузить сохранённые книги из браузера.',
    }
  }
}

const savedBooks = typeof window === 'undefined'
  ? { books: [], error: '' }
  : readSavedBooks()

const initialState = {
  books: savedBooks.books,
  storageError: savedBooks.error,
  isLoading: true,
  isApiAvailable: false,
  loadError: '',
  page: 1,
}

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    setBooks(state, action) {
      state.books = action.payload
      state.page = Math.min(
        state.page,
        Math.max(1, getPageCount(state.books.length, BOOKS_PER_PAGE)),
      )
    },
    setPage(state, action) {
      state.page = Math.min(
        Math.max(1, action.payload),
        Math.max(1, getPageCount(state.books.length, BOOKS_PER_PAGE)),
      )
    },
    setStorageError(state, action) {
      state.storageError = action.payload
    },
    setLoading(state, action) {
      state.isLoading = action.payload
    },
    setApiAvailable(state, action) {
      state.isApiAvailable = action.payload
    },
    setLoadError(state, action) {
      state.loadError = action.payload
    },
  },
})

export const {
  setApiAvailable,
  setBooks,
  setLoadError,
  setLoading,
  setPage,
  setStorageError,
} = booksSlice.actions
export const booksReducer = booksSlice.reducer
