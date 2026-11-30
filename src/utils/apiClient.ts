import axios from 'axios'
import type { AxiosError } from 'axios'
import type { IApiErrorData } from '../types/api'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

const api = axios.create({
  baseURL: apiUrl,
})

export function toApiError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as IApiErrorData | undefined
    const message = (typeof data?.message === 'string' && data.message) || error.message
    return new Error(message)
  }
  return error instanceof Error ? error : new Error('Неизвестная ошибка')
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(toApiError(error)),
)

export default api
