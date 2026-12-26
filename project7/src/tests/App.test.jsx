import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { booksReducer } from '../store/booksSlice'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

describe('book catalog', () => {
  it('loads the catalog and changes the visible books when a page is selected', async () => {
    const books = Array.from({ length: 7 }, (_, index) => ({
      id: index + 1,
      title: `Book ${index + 1}`,
      author: 'Test Author',
      ISBN: `isbn-${index + 1}`,
      price: 10,
      img: '',
      description: '',
      isExist: true,
    }))
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => books,
      }),
    )
    const store = configureStore({ reducer: { books: booksReducer } })

    render(
      <Provider store={store}>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </Provider>,
    )

    expect(await screen.findByRole('link', { name: 'Book 1' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Book 6' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Book 7' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Страница 2' }))

    expect(await screen.findByRole('link', { name: 'Book 7' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Book 1' })).toBeNull()
    expect(screen.getByText('Страница 2 из 2')).toBeTruthy()
  })
})
