import type { Customer, Paginated } from '@/types'

import { http, orgPath } from './api'

export interface CustomerInput {
  name: string
  phone?: string
  email?: string
  document?: string
  address?: string
}

export interface CustomerUpdateInput {
  name?: string
  phone?: string | null
  email?: string | null
  document?: string | null
  address?: string | null
}

export const customersService = {
  list: (query: { page?: number; pageSize?: number; q?: string } = {}) =>
    http.get<Paginated<Customer>>(orgPath('/customers'), query),
  get: async (id: string) => (await http.get<{ customer: Customer }>(orgPath(`/customers/${id}`))).customer,
  create: async (input: CustomerInput) =>
    (await http.post<{ customer: Customer }>(orgPath('/customers'), input)).customer,
  update: async (id: string, input: CustomerUpdateInput) =>
    (await http.patch<{ customer: Customer }>(orgPath(`/customers/${id}`), input)).customer,
}
