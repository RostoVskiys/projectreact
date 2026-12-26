export const BOOKS_PER_PAGE = 6

export function getPageCount(totalItems, pageSize = BOOKS_PER_PAGE) {
  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError('Page size must be a positive integer.')
  }

  return Math.ceil(totalItems / pageSize)
}

export function getPaginatedBooks(books, page, pageSize = BOOKS_PER_PAGE) {
  const totalPages = getPageCount(books.length, pageSize)
  const currentPage = Math.min(Math.max(1, page), Math.max(1, totalPages))
  const startIndex = (currentPage - 1) * pageSize

  return books.slice(startIndex, startIndex + pageSize)
}
