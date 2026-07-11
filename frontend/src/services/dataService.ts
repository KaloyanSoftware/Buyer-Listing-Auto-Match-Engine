import apiClient from '@/api/client'
import type { BuyerListItem, BuyerResponse, CreateBuyerRequest, BuyerStatus } from '@/model/buyer'

export const buyerService = {
  list: (status?: BuyerStatus) =>
    apiClient
      .get<BuyerListItem[]>('/buyers', { params: status ? { status } : {} })
      .then(r => r.data),

  getById: (id: string) =>
    apiClient.get<BuyerResponse>(`/buyers/${id}`).then(r => r.data),

  create: (data: CreateBuyerRequest) =>
    apiClient.post<BuyerResponse>('/buyers', data).then(r => r.data),

  updateStatus: (id: string, status: BuyerStatus) =>
    apiClient.patch<void>(`/buyers/${id}/status`, { status }).then(r => r.data),

  markContacted: (id: string) =>
    apiClient.patch<void>(`/buyers/${id}/contacted`).then(r => r.data),
}
