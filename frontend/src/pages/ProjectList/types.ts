export interface Project {
    _id: string
    code: string
    title: string
    note: string
    active: boolean
    done: boolean
    typ: "project" | "routine" | "other"
    tags: string[]
    stDate: string
    endDate?: string
    arrHeader: string[]
    arrBudget: string[]
    arrActual: string[]
    arrTransaction: string[]
    arrPicture?: string[]
    finance?: {
        budget: {
            income: number
            expense: number
        }
        actual: {
            income: number
            expense: number
        }
        transaction: {
            income: number
            expense: number
        }
    }
    updatedBy: string
    createdAt: string
    lastAccess: string
}