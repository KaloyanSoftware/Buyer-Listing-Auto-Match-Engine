export type UserRole = 'ADMIN' | 'AGENT'

export interface AppUser {
  id: string
  externalUid: string
  email: string
  fullName: string
  role: UserRole
  agencyId: string
  agencyName: string
}
