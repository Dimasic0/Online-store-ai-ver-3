import { Link } from 'react-router-dom'
import './NotFoundPage.css'

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <h1 className="not-found-page__title">Страница не найдена</h1>
      <p className="not-found-page__text">Такой страницы не существует или она была удалена.</p>
      <Link to="/" className="not-found-page__link">Вернуться в каталог</Link>
    </main>
  )
}

export default NotFoundPage
