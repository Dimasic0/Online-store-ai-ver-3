import axios from 'axios'
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { IApiErrorData } from '../types/api'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

// Ключ хранения токена в localStorage
export const AUTH_TOKEN_KEY = 'authToken'

// Чтение/запись/удаление токена — единственное место работы с localStorage
export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token: string): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearAuthToken(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

const api = axios.create({
  baseURL: apiUrl,
})

// Подстановка Bearer-токена в каждый запрос
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function toApiError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as IApiErrorData | undefined
    const message = (typeof data?.message === 'string' && data.message) || error.message
    return new Error(message)
  }
  return error instanceof Error ? error : new Error('Неизвестная ошибка')
}

// При 401 сбрасываем токен: сессия больше не действительна
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearAuthToken()
    }
    return Promise.reject(toApiError(error))
  },
)

// Аналогичные интерцепторы для любого дополнительного axios-инстанса (например, корзины)
export function applyAuthInterceptors(instance: AxiosInstance): void {
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = getAuthToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })
  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        clearAuthToken()
      }
      return Promise.reject(toApiError(error))
    },
  )
}

export default api