import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import {
  setApiAvailable,
  setBooks,
  setLoadError,
  setLoading,
  setPage,
  setStorageError,
} from './store/booksSlice'
import { BOOKS_PER_PAGE, getPageCount, getPaginatedBooks } from './utils/pagination'
import Pagination from './components/Pagination'
import './App.css'

const BOOKS_STORAGE_KEY = 'ranok-books'
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.VITE_BOOKS_API_URL || 'http://localhost:3001/books').replace(
    /\/books\/?$/,
    '',
  )
).replace(/\/$/, '')
const BOOKS_API_URL = `${API_BASE_URL}/books`

function BookImage({ src, title }) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div
        className="book-image-placeholder"
        role="img"
        aria-label={`Обложка книги «${title}»`}
      >
        Изображение недоступно
      </div>
    )
  }

  return (
    <img
      className="book-card-image"
      src={src}
      alt={`Обложка книги «${title}»`}
      onError={() => setHasError(true)}
    />
  )
}

function BookDetails({ books, isLoading }) {
  const { id } = useParams()
  const book = books.find(
    (item) => String(item.id) === id || String(item.ISBN) === id,
  )

  if (isLoading) {
    return (
      <section className="catalog-view book-detail-view" role="status">
        Завантаження інформації про книгу...
      </section>
    )
  }

  if (!book) {
    return (
      <section className="catalog-view book-detail-view">
        <h1>Книга не знайдена</h1>
        <p>Книги с таким идентификатором нет в каталоге.</p>
        <Link className="header-link book-back-link" to="/">
          Вернуться к каталогу
        </Link>
      </section>
    )
  }

  return (
    <section className="catalog-view book-detail-view">
      <Link className="header-link book-back-link" to="/">
        ← Вернуться к каталогу
      </Link>
      <div className="book-detail-content">
        <div className="book-detail-cover">
          <BookImage src={book.img ?? book.image} title={book.title} />
        </div>
        <div>
          <span className="intro-label">ИНФОРМАЦИЯ О КНИГЕ</span>
          <h1>{book.title}</h1>
          <p className="book-author">{book.author}</p>
          <p className="book-isbn">ISBN: {book.ISBN}</p>
          <p className="book-detail-description">
            {book.description || 'Описание книги не указано.'}
          </p>
          <div className="book-card-footer">
            <strong>{Number(book.price).toFixed(2)} ₴</strong>
            <span className={book.isExist ? 'in-stock' : 'out-of-stock'}>
              {book.isExist ? 'В наявності' : 'Немає в наявності'}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  const dispatch = useDispatch()
  const {
    books,
    storageError,
    isLoading,
    isApiAvailable,
    loadError,
    page,
  } = useSelector((state) => state.books)
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname.replace(/\/+$/, '') || '/'
  const pageByPath = {
    '/': 'catalog',
    '/add-book': 'create',
    '/register': 'register',
    '/login': 'login',
  }
  const currentPage =
    pageByPath[pathname] ??
    (pathname.startsWith('/books/')
      ? 'book'
      : pathname === '/'
        ? 'catalog'
        : 'notFound')
  const titleInputRef = useRef(null)
  function setCurrentPage(page) {
    const pathByPage = {
      catalog: '/',
      create: '/add-book',
      register: '/register',
      login: '/login',
    }
    navigate(pathByPage[page] ?? '/')
  }

  const [authUsers, setAuthUsers] = useState([])
  const [loggedInUser, setLoggedInUser] = useState('')
  const [authFormData, setAuthFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [saveNotice, setSaveNotice] = useState('')
  const [deleteCandidate, setDeleteCandidate] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    ISBN: '',
    price: '',
    img: '',
    description: '',
    isExist: false,
  })
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (currentPage === 'create') {
      titleInputRef.current?.focus()
    }
  }, [currentPage])

  useEffect(() => {
    let isActive = true

    const loadBooks = async () => {
      try {
        const response = await fetch(BOOKS_API_URL)
        if (!response.ok) {
          throw new Error(`Помилка сервера: ${response.status}`)
        }

        const serverBooks = await response.json()
        if (!Array.isArray(serverBooks)) {
          throw new TypeError('Server returned a non-array books response.')
        }

        if (!isActive) return
        dispatch(setApiAvailable(true))
        dispatch(setLoadError(''))
        dispatch(setBooks(serverBooks))
        dispatch(setStorageError(''))
        try {
          window.localStorage.setItem(
            BOOKS_STORAGE_KEY,
            JSON.stringify(serverBooks),
          )
        } catch (error) {
          console.error('Не удалось сохранить каталог в localStorage.', error)
          dispatch(setStorageError('Каталог загружен, но не сохранён в браузере.'))
        }
      } catch (error) {
        console.warn('Не удалось загрузить книги с json-server.', error)
        if (isActive) {
          dispatch(setApiAvailable(false))
          dispatch(setLoadError(
            'Сервер недоступен. Каталог работает с данными, сохранёнными в этом браузере.',
          ))
        }
      } finally {
        if (isActive) dispatch(setLoading(false))
      }
    }

    loadBooks()
    return () => {
      isActive = false
    }
  }, [dispatch])

  useEffect(() => {
    if (!deleteCandidate) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') setDeleteCandidate(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [deleteCandidate])

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setFormData((currentData) => ({
      ...currentData,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setSaveError('')
    setSaveNotice('')
  }

  function handleAuthChange(event) {
    const { name, value } = event.target
    setAuthFormData((currentData) => ({ ...currentData, [name]: value }))
    setAuthError('')
    setAuthMessage('')
  }

  function handleAuthSubmit(event) {
    event.preventDefault()
    setAuthError('')
    setAuthMessage('')

    const email = authFormData.email.trim().toLowerCase()
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    if (!validEmail) {
      setAuthError('Введите корректный адрес электронной почты.')
      return
    }

    if (authFormData.password.length < 6) {
      setAuthError('Пароль должен содержать не менее 6 символов.')
      return
    }

    if (currentPage === 'register') {
      if (!authFormData.name.trim()) {
        setAuthError('Введите имя.')
        return
      }

      if (authFormData.password !== authFormData.confirmPassword) {
        setAuthError('Пароли не совпадают.')
        return
      }

      if (authUsers.some((user) => user.email === email)) {
        setAuthError('Пользователь с таким адресом уже зарегистрирован.')
        return
      }

      setAuthUsers((users) => [
        ...users,
        { email, password: authFormData.password },
      ])
      setAuthFormData({
        name: '',
        email,
        password: '',
        confirmPassword: '',
      })
      setCurrentPage('login')
      setAuthMessage('Демо-регистрация завершена. Теперь войдите в аккаунт.')
      return
    }

    const user = authUsers.find(
      (savedUser) =>
        savedUser.email === email && savedUser.password === authFormData.password,
    )

    if (!user) {
      setAuthError('Пользователь не найден в этой демо-сессии. Зарегистрируйтесь.')
      return
    }

    setLoggedInUser(user.email)
    setCurrentPage('catalog')
    setAuthMessage(`Вы вошли как ${user.email}.`)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaveError('')

    const newErrors = {}
    const requiredFields = ['title', 'author', 'ISBN', 'price']

    requiredFields.forEach((field) => {
      if (String(formData[field]).trim() === '') {
        newErrors[field] = 'Заполните это поле.'
      }
    })

    const price = Number(formData.price)
    if (
      String(formData.price).trim() &&
      (!Number.isFinite(price) || price < 0)
    ) {
      newErrors.price = 'Введите число больше или равное нулю.'
    }

    if (formData.img.trim()) {
      try {
        const imageUrl = new URL(formData.img.trim())
        if (!['http:', 'https:'].includes(imageUrl.protocol)) {
          newErrors.img =
            'Введите URL изображения, начинающийся с http:// или https://.'
        }
      } catch {
        newErrors.img = 'Введите корректный URL изображения.'
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const book = {
      title: formData.title.trim(),
      author: formData.author.trim(),
      ISBN: formData.ISBN.trim(),
      price: Number(formData.price),
      img: formData.img.trim(),
      description: formData.description.trim(),
      isExist: Boolean(formData.isExist),
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(BOOKS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(book),
      })

      if (!response.ok) {
        throw new Error(`Помилка сервера: ${response.status}`)
      }

      const createdBook = await response.json()
      const normalizedBook = { ...book, ...createdBook }
      const updatedBooks = [...books, normalizedBook]

      dispatch(setApiAvailable(true))
      dispatch(setStorageError(''))
      try {
        window.localStorage.setItem(
          BOOKS_STORAGE_KEY,
          JSON.stringify(updatedBooks),
        )
      } catch (error) {
        console.warn('Не удалось сохранить новую книгу в localStorage.', error)
      }
      dispatch(setBooks(updatedBooks))
      dispatch(setPage(getPageCount(updatedBooks.length, BOOKS_PER_PAGE)))
      setFormData({
        title: '',
        author: '',
        ISBN: '',
        price: '',
        img: '',
        description: '',
        isExist: false,
      })
      setErrors({})
      setSaveNotice('')
      setCurrentPage('catalog')
    } catch (error) {
      console.error('Не удалось создать книгу через json-server.', error)
      dispatch(setApiAvailable(false))
      const localBook = { ...book, id: `local-${Date.now()}` }
      const updatedBooks = [...books, localBook]
      dispatch(setBooks(updatedBooks))
      dispatch(setStorageError(''))
      dispatch(setPage(getPageCount(updatedBooks.length, BOOKS_PER_PAGE)))
      setCurrentPage('catalog')
      setSaveNotice(
        'Сервер недоступен: книгу збережено лише в цьому браузері.',
      )
      try {
        window.localStorage.setItem(
          BOOKS_STORAGE_KEY,
          JSON.stringify(updatedBooks),
        )
      } catch (storageError) {
        console.error('Не удалось сохранить книгу в localStorage.', storageError)
        dispatch(
          setStorageError(
            'Книгу додано до поточного списку, але не вдалося зберегти її в браузері.',
          ),
        )
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDeleteBook(id) {
    if (id === undefined || id === null) {
      dispatch(setStorageError('Не удалось удалить книгу: у неё отсутствует ID.'))
      return
    }

    setDeletingId(id)
    dispatch(setStorageError(''))
    let serverUnavailable = false
    try {
      if (isApiAvailable) {
        try {
          const response = await fetch(
            `${API_BASE_URL}/books/${encodeURIComponent(String(id))}`,
            { method: 'DELETE' },
          )

          if (!response.ok) {
            throw new Error(`Сервер вернул ошибку ${response.status}.`)
          }
        } catch (error) {
          console.error('Не удалось удалить книгу с сервера.', error)
          dispatch(setApiAvailable(false))
          serverUnavailable = true
        }
      }

      const updatedBooks = books.filter(
        (book) => String(book.id) !== String(id),
      )
      dispatch(setBooks(updatedBooks))
      setSaveNotice(
        serverUnavailable
          ? 'Сервер недоступен: книгу видалено лише в цьому браузері.'
          : '',
      )
      try {
        window.localStorage.setItem(
          BOOKS_STORAGE_KEY,
          JSON.stringify(updatedBooks),
        )
      } catch (error) {
        console.error('Не удалось синхронизировать каталог с localStorage.', error)
        dispatch(
          setStorageError(
            'Книгу видалено з поточного списку, але не вдалося зберегти зміни в браузері.',
          ),
        )
      }
    } finally {
      setDeletingId(null)
    }
  }

  async function confirmDeleteBook() {
    if (!deleteCandidate) return
    await handleDeleteBook(deleteCandidate.id)
    setDeleteCandidate(null)
  }

  const visibleBooks = getPaginatedBooks(books, page, BOOKS_PER_PAGE)
  const totalPages = getPageCount(books.length, BOOKS_PER_PAGE)

  const pageIntro = {
    create: {
      title: 'Додайте нову книгу',
      description: 'Заповніть інформацію про книгу, щоб додати її до каталогу.',
    },
    register: {
      title: 'Створіть акаунт',
      description: 'Демо-реєстрація працює лише до перезавантаження сторінки.',
    },
    login: {
      title: 'Увійдіть в акаунт',
      description: 'Демо-вхід доступний після реєстрації в цій сесії.',
    },
  }[currentPage]

  return (
    <div className="page">
      <div className="promo-bar">
        Книжки, з якими приходить свято! Обирай свою <span>✦</span>
      </div>

      <header className="site-header">
        <button
          className="brand"
          type="button"
          onClick={() => setCurrentPage('catalog')}
          aria-label="Перейти в каталог Ранок"
        >
          <span className="brand-small">ВИДАВНИЦТВО</span>
          <span className="brand-name">РАНОК</span>
          <span className="brand-tagline">Працюємо для розвитку та успіху дітей</span>
        </button>
        <div className="header-note">
          Книги для всебічного розвитку дітей та дорослих
        </div>
        <a className="header-contact" href="tel:+380675465373">
          <span className="contact-label">Зателефонуйте нам</span>
          <span>(067) 546 53 73</span>
        </a>
        <nav className="header-actions" aria-label="Навигация">
          <button
            className="catalog-button"
            type="button"
            onClick={() => setCurrentPage('catalog')}
          >
            <span aria-hidden="true">☰</span> Каталог
          </button>
          <button
            className="header-link"
            type="button"
            onClick={() => setCurrentPage('create')}
          >
            Додати книгу
          </button>
          <button
            className="header-link"
            type="button"
            onClick={() => {
              setCurrentPage('register')
              setAuthError('')
              setAuthMessage('')
            }}
          >
            Реєстрація
          </button>
          <button
            className="header-link"
            type="button"
            onClick={() => {
              setCurrentPage('login')
              setAuthError('')
              setAuthMessage('')
            }}
          >
            Вхід
          </button>
          {loggedInUser && (
            <button
              className="header-link"
              type="button"
              onClick={() => {
                setLoggedInUser('')
                setCurrentPage('catalog')
                setAuthMessage('Вы вышли из аккаунта.')
              }}
            >
              Вийти
            </button>
          )}
        </nav>
      </header>

      <Routes>
        <Route
          element={
            <main className="main-content">
              {currentPage === 'book' || currentPage === 'notFound' ? null : currentPage === 'catalog' ? (
          <section className="catalog-view">
            <div className="catalog-heading">
              <div>
                <span className="intro-label">СВІТ КНИГ ПОЧИНАЄТЬСЯ ТУТ</span>
                <h1>Каталог книг</h1>
                <p>
                  Збережено книг: {books.length}
                </p>
              </div>
              <button
                className="submit-button catalog-add-button"
                type="button"
                onClick={() => {
                  setCurrentPage('create')
                  setSaveError('')
                }}
              >
                Додати книгу
              </button>
            </div>

            {storageError && (
              <div className="field-error" role="alert">
                {storageError}
              </div>
            )}
            {loadError && (
              <div className="catalog-notice" role="status">
                {loadError}
              </div>
            )}
            {saveNotice && (
              <div className="catalog-notice" role="status">
                {saveNotice}
              </div>
            )}

            {isLoading ? (
              <div className="empty-catalog" role="status">
                Завантаження каталогу...
              </div>
            ) : books.length ? (
              <>
                <div className="book-grid">
                  {visibleBooks.map((book, index) => (
                    <article
                      className="book-card"
                      key={book.id ?? `${book.ISBN}-${index}`}
                    >
                      <BookImage src={book.img ?? book.image} title={book.title} />
                      <div className="book-card-content">
                        <h2>
                          <Link
                            className="book-details-link"
                            to={`/books/${encodeURIComponent(String(book.id ?? book.ISBN))}`}
                          >
                            {book.title}
                          </Link>
                        </h2>
                        <p className="book-author">{book.author}</p>
                        <p className="book-isbn">ISBN: {book.ISBN}</p>
                        <p className="book-description">{book.description}</p>
                        <div className="book-card-footer">
                          <strong>{Number(book.price).toFixed(2)} ₴</strong>
                          <span className={book.isExist ? 'in-stock' : 'out-of-stock'}>
                            {book.isExist ? 'В наявності' : 'Немає в наявності'}
                          </span>
                        </div>
                        <button
                          className="delete-book-button"
                          type="button"
                          onClick={() => setDeleteCandidate(book)}
                          disabled={String(deletingId) === String(book.id)}
                        >
                          {String(deletingId) === String(book.id)
                            ? 'Видалення...'
                            : 'Видалити'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={(nextPage) => dispatch(setPage(nextPage))}
                />
              </>
            ) : (
              <div className="empty-catalog">
                <p>У каталозі поки немає книг.</p>
                <button
                  className="header-link"
                  type="button"
                  onClick={() => setCurrentPage('create')}
                >
                  Додати першу книгу
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="register-card">
          <div className="card-intro">
            <span className="intro-label">СВІТ КНИГ ПОЧИНАЄТЬСЯ ТУТ</span>
            <h1>{pageIntro.title}</h1>
            <p>{pageIntro.description}</p>
            <div className="book-mark" aria-hidden="true">
              <span>РА</span>
              <span>НОК</span>
            </div>
          </div>

          <div className="form-side">
            {currentPage === 'create' && (
              <>
            <h2>Створення книги</h2>
            <p className="form-description">Заповніть усі поля форми</p>

            {saveError && (
              <div className="field-error" role="alert">
                {saveError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="title">Назва книги</label>
                <input
                  ref={titleInputRef}
                  id="title"
                  name="title"
                  type="text"
                  placeholder="Введіть назву книги"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? 'title-error' : undefined}
                />
                {errors.title && (
                  <span className="field-error" id="title-error" role="alert">
                    {errors.title}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="author">Автор</label>
                <input
                  id="author"
                  name="author"
                  type="text"
                  placeholder="Введіть ім'я автора"
                  value={formData.author}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.author)}
                  aria-describedby={errors.author ? 'author-error' : undefined}
                />
                {errors.author && (
                  <span className="field-error" id="author-error" role="alert">
                    {errors.author}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="ISBN">ISBN</label>
                <input
                  id="ISBN"
                  name="ISBN"
                  type="text"
                  placeholder="Введіть ISBN"
                  value={formData.ISBN}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.ISBN)}
                  aria-describedby={errors.ISBN ? 'ISBN-error' : undefined}
                />
                {errors.ISBN && (
                  <span className="field-error" id="ISBN-error" role="alert">
                    {errors.ISBN}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="price">Ціна</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="Наприклад, 349.50"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? 'price-error' : undefined}
                />
                {errors.price && (
                  <span className="field-error" id="price-error" role="alert">
                    {errors.price}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="img">Зображення (URL)</label>
                <input
                  id="img"
                  name="img"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.img}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.img)}
                  aria-describedby={errors.img ? 'img-error' : undefined}
                />
                {errors.img && (
                  <span className="field-error" id="img-error" role="alert">
                    {errors.img}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="description">Опис</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Введіть опис книги"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? 'description-error' : undefined
                  }
                />
                {errors.description && (
                  <span className="field-error" id="description-error" role="alert">
                    {errors.description}
                  </span>
                )}
              </div>

              <div className="checkbox-field">
                <input
                  id="isExist"
                  name="isExist"
                  type="checkbox"
                  checked={formData.isExist}
                  onChange={handleChange}
                />
                <label htmlFor="isExist">Є в наявності</label>
              </div>

              <button
                className="submit-button"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Збереження...' : 'Зберегти'}
              </button>
              <p className="form-footnote">
                Позначте наявність книги у каталозі.
              </p>
            </form>
              </>
            )}
            {(currentPage === 'register' || currentPage === 'login') && (
              <>
                <h2>{currentPage === 'register' ? 'Реєстрація' : 'Вхід'}</h2>
                <p className="form-description">
                  {currentPage === 'register'
                    ? 'Створіть демо-акаунт'
                    : 'Увійдіть у демо-акаунт'}
                </p>

                {authMessage && (
                  <div className="success-message" role="status">
                    {authMessage}
                  </div>
                )}
                {authError && (
                  <div className="field-error" role="alert">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} noValidate>
                  {currentPage === 'register' && (
                    <div className="form-field">
                      <label htmlFor="auth-name">Имя</label>
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={authFormData.name}
                        onChange={handleAuthChange}
                        required
                      />
                    </div>
                  )}
                  <div className="form-field">
                    <label htmlFor="auth-email">Электронная почта</label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={authFormData.email}
                      onChange={handleAuthChange}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="auth-password">Пароль</label>
                    <input
                      id="auth-password"
                      name="password"
                      type="password"
                      autoComplete={
                        currentPage === 'register' ? 'new-password' : 'current-password'
                      }
                      value={authFormData.password}
                      onChange={handleAuthChange}
                      required
                    />
                  </div>
                  {currentPage === 'register' && (
                    <div className="form-field">
                      <label htmlFor="auth-confirm-password">Повторите пароль</label>
                      <input
                        id="auth-confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        value={authFormData.confirmPassword}
                        onChange={handleAuthChange}
                        required
                      />
                    </div>
                  )}
                  <button className="submit-button" type="submit">
                    {currentPage === 'register' ? 'Зарегистрироваться' : 'Войти'}
                  </button>
                </form>
                <p className="form-footnote">
                  Демо без backend: аккаунт действует только до перезагрузки
                  страницы, пароль не сохраняется в браузере.
                </p>
                <p className="auth-switch">
                  {currentPage === 'register'
                    ? 'Уже есть аккаунт? '
                    : 'Нет аккаунта? '}
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => {
                      setCurrentPage(
                        currentPage === 'register' ? 'login' : 'register',
                      )
                      setAuthError('')
                      setAuthMessage('')
                    }}
                  >
                    {currentPage === 'register' ? 'Войти' : 'Зарегистрироваться'}
                  </button>
                </p>
              </>
            )}
          </div>
          </section>
              )}
              <Outlet />
            </main>
          }
        >
          <Route index element={null} />
          <Route path="add-book" element={null} />
          <Route path="register" element={null} />
          <Route path="login" element={null} />
          <Route
            path="books/:id"
            element={<BookDetails books={books} isLoading={isLoading} />}
          />
          <Route
            path="*"
            element={
              <section className="catalog-view">
                <h1>Страница не найдена</h1>
                <Link className="header-link book-back-link" to="/">
                  Вернуться к каталогу
                </Link>
              </section>
            }
          />
        </Route>
      </Routes>

      <footer className="site-footer">
        <span>РАНОК</span> — книги, которые вдохновляют
      </footer>
      {deleteCandidate &&
        createPortal(
          <div
            className="modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDeleteCandidate(null)
              }
            }}
          >
            <section
              className="delete-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
            >
              <h2 id="delete-dialog-title">Видалити книгу?</h2>
              <p>
                Ви справді хочете видалити «{deleteCandidate.title}» з каталогу?
              </p>
              <div className="dialog-actions">
                <button
                  className="header-link"
                  type="button"
                  onClick={() => setDeleteCandidate(null)}
                  disabled={deletingId !== null}
                >
                  Скасувати
                </button>
                <button
                  className="dialog-delete-button"
                  type="button"
                  onClick={confirmDeleteBook}
                  disabled={deletingId !== null}
                >
                  {deletingId !== null ? 'Видалення...' : 'Видалити'}
                </button>
              </div>
            </section>
          </div>,
          document.getElementById('modal-root'),
        )}
    </div>
  )
}

export default App
