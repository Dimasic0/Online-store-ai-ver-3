import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationOptions, UseMutationResult } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import axios from 'axios'
import { toApiError } from '../utils/apiClient'
import type { IUpdateQuantityPayload } from '../types/cart'

const cartApi = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'http://localhost:3001'}/api/cart-items`,
})

cartApi.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(toApiError(error)),
)

type TCartMutationOptions<TData, TVariables = unknown> = Omit<
  UseMutationOptions<TData, AxiosError, TVariables>,
  'mutationFn'
>

function useCartMutation<TData = void, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: TCartMutationOptions<TData, TVariables>,
): UseMutationResult<TData, AxiosError, TVariables> {
  const queryClient = useQueryClient()

  const { onSuccess, onError, ...restOptions } = options ?? {}

  return useMutation({
    mutationFn,
    ...restOptions,
    onSuccess: (data, variables, context, mutation) => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      onSuccess?.(data, variables, context, mutation)
    },
    onError: (error, variables, context, mutation) => {
      onError?.(error, variables, context, mutation)
    },
  })
}

export function useAddToCart(options?: TCartMutationOptions<void, number>) {
  return useCartMutation(
    async (productId: number) => {
      await cartApi.post('', { productId })
    },
    options,
  )
}

export function useChangeQuantity(
  options?: TCartMutationOptions<void, IUpdateQuantityPayload>,
) {
  return useCartMutation(async ({ id, quantity }: IUpdateQuantityPayload) => {
    await cartApi.patch(`/${id}`, { quantity })
  }, options)
}

export function useRemoveItem(options?: TCartMutationOptions<void, number>) {
  return useCartMutation(async (id: number) => {
    await cartApi.delete(`/${id}`)
  }, options)
}
