import axios from 'axios'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

const api = axios.create({
  baseURL: apiUrl,
})

export function toApiError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const message =
      (typeof error.response?.data?.message === 'string' && error.response.data.message) ||
      error.message
    return new Error(message)
  }
  return error instanceof Error ? error : new Error('Неизвестная ошибка')
}

export default api
