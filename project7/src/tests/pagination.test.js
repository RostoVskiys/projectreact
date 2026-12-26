import { describe, expect, it } from 'vitest'
import { getPageCount, getPaginatedBooks } from '../utils/pagination'

describe('book pagination', () => {
  const books = Array.from({ length: 13 }, (_, index) => `Book ${index + 1}`)

  it('calculates page count and returns only the requested page', () => {
    expect(getPageCount(books.length, 6)).toBe(3)
    expect(getPaginatedBooks(books, 2, 6)).toEqual([
      'Book 7',
      'Book 8',
      'Book 9',
      'Book 10',
      'Book 11',
      'Book 12',
    ])
  })

  it('returns the remaining books on the last page and handles an empty list', () => {
    expect(getPaginatedBooks(books, 3, 6)).toEqual(['Book 13'])
    expect(getPageCount(0, 6)).toBe(0)
    expect(getPaginatedBooks([], 1, 6)).toEqual([])
  })

  it('clamps page numbers and rejects an invalid page size', () => {
    expect(getPaginatedBooks(books, 20, 6)).toEqual(['Book 13'])
    expect(getPaginatedBooks(books, 0, 6)).toEqual(books.slice(0, 6))
    expect(() => getPaginatedBooks(books, 1, 0)).toThrow(RangeError)
  })
})
