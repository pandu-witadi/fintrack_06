export interface User {
    _id: string
    username: string
    email: string
    role: string
    type: string
    fullname?: string
    deposit?: { total?: number }
    createdAt: string
    lastAccess: string
}