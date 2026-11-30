import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationOptions, UseMutationResult } from '@tanstack/react-query'
import type { AxiosError, AxiosInstance } from 'axios'
import axios from 'axios'
import { toApiError } from '../utils/apiClient'
import type { TApiError } from "../types/api";
import type { IAddToCartPayload, IUpdateQuantityPayload } from '../types/cart'

// Отдельный axios-инстанс корзины: базовый путь задан один раз,
// в хуках ниже указываются только относительные пути
const cartApi: AxiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'http://localhost:3001'}/api/cart-items`,
})

// Нормализация ошибок axios в Error через общий toApiError
cartApi.interceptors.response.use(
  (response) => response,
  (error: TApiError) => Promise.reject(toApiError(error)),
);

// Опции мутации без mutationFn — он передаётся отдельным аргументом в useCartMutation
type TCartMutationOptions<TData, TVariables = unknown> = Omit<
  UseMutationOptions<TData, TApiError, TVariables>,
  "mutationFn"
>;

// Базовый хук: после любой мутации инвалидирует кэш корзины ['cart'],
// колбэки onSuccess/onError из опций вызываются после встроенных обработчиков
function useCartMutation<TData = void, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: TCartMutationOptions<TData, TVariables>,
): UseMutationResult<TData, TApiError, TVariables> {
  const queryClient = useQueryClient();

  const { onSuccess, onError, ...restOptions } = options ?? {};

  return useMutation({
    mutationFn,
    ...restOptions,
    onSuccess: (data, variables, context, mutation) => {
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      onSuccess?.(data, variables, context, mutation);
    },
    onError: (error, variables, context, mutation) => {
      onError?.(error, variables, context, mutation);
    },
  });
}

// Добавление товара в корзину (переменная — id товара)
export function useAddToCart(options?: TCartMutationOptions<void, number>) {
  return useCartMutation(
    async (productId: number) => {
      await cartApi.post<void>('', { productId } satisfies IAddToCartPayload)
    },
    options,
  )
}

// Изменение количества у позиции корзины (id + quantity)
export function useChangeQuantity(
  options?: TCartMutationOptions<void, IUpdateQuantityPayload>,
) {
  return useCartMutation(async ({ id, quantity }: IUpdateQuantityPayload) => {
    await cartApi.patch<void>(`/${id}`, { quantity })
  }, options)
}

// Удаление позиции корзины (переменная — id позиции)
export function useRemoveItem(options?: TCartMutationOptions<void, number>) {
  return useCartMutation(async (id: number) => {
    await cartApi.delete(`/${id}`)
  }, options)
}
