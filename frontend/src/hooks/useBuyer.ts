import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { buyerService } from '@/services/dataService'
import type { BuyerStatus, CreateBuyerRequest } from '@/model/buyer'

export function useBuyers(status?: BuyerStatus) {
  return useQuery({
    queryKey: ['buyers', status],
    queryFn: () => buyerService.list(status),
  })
}

export function useBuyer(id: string) {
  return useQuery({
    queryKey: ['buyer', id],
    queryFn: () => buyerService.getById(id),
    enabled: !!id,
  })
}

export function useCreateBuyer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateBuyerRequest) => buyerService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['buyers'] }),
  })
}

export function useUpdateBuyerStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BuyerStatus }) =>
      buyerService.updateStatus(id, status),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ['buyers'] })
      qc.invalidateQueries({ queryKey: ['buyer', id] })
    },
  })
}
