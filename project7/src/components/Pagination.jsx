export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages < 1) return null

  return (
    <nav className="pagination" aria-label="Пагинация каталога">
      <button
        className="pagination-button"
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Предыдущая страница"
      >
        Назад
      </button>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (pageNumber) => (
          <button
            className="pagination-button"
            type="button"
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            aria-label={`Страница ${pageNumber}`}
            aria-current={currentPage === pageNumber ? 'page' : undefined}
          >
            {pageNumber}
          </button>
        ),
      )}
      <span className="pagination-status">
        Страница {currentPage} из {totalPages}
      </span>
      <button
        className="pagination-button"
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Следующая страница"
      >
        Вперед
      </button>
    </nav>
  )
}
