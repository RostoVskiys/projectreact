import { describe, expect, it } from 'vitest'
import { booksReducer, setBooks, setPage } from '../store/booksSlice'

describe('books reducer', () => {
  it('updates the selected page and clamps it when books are removed', () => {
    const books = Array.from({ length: 13 }, (_, index) => ({
      id: index + 1,
      title: `Book ${index + 1}`,
    }))
    const stateOnLastPage = booksReducer(undefined, setBooks(books))
    const updatedState = booksReducer(stateOnLastPage, setPage(3))
    const stateAfterRemoval = booksReducer(
      updatedState,
      setBooks(books.slice(0, 12)),
    )

    expect(stateAfterRemoval.books).toHaveLength(12)
    expect(stateAfterRemoval.page).toBe(2)
  })
})
