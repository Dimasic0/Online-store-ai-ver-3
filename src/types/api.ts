import type { AxiosError } from 'axios'

export interface IApiErrorData {
  message?: string
}

export type TApiError = AxiosError<IApiErrorData>
