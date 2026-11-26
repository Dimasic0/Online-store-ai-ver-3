import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseMutationOptions, UseMutationResult } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { addCartItem, deleteCartItem, updateQuantity } from '../utils/cartApi'

type TCartMutationOptions<TData, TVariables> = Omit<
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
  return useCartMutation((productId: number) => addCartItem(productId), options)
}

export function useChangeQuantity(options?: TCartMutationOptions<void, { id: number; quantity: number }>) {
  return useCartMutation(
    ({ id, quantity }: { id: number; quantity: number }) => updateQuantity(id, quantity),
    options,
  )
}

export function useRemoveItem(options?: TCartMutationOptions<void, number>) {
  return useCartMutation((id: number) => deleteCartItem(id), options)
}
