import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Info, Wallet, Receipt, Edit } from "lucide-react"
import { formatDateTime, formatDate, formatNumber } from "@/utils/formatters"
import { EditProjectForm } from "./EditProjectForm"

interface Project {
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
    updatedByUsername?: string
    lastAccess: string
}

export const ProjectDetail = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [project, setProject] = useState<Project | null>(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<"info" | "budget" | "actual" | "transaction">("info")
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    useEffect(() => {
        const fetchProjectInfo = async () => {
            if (!id) return
            setLoading(true)
            try {
                const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${id}/info`)
                const data = await response.json()
                setProject(data)
            } catch (err) {
                console.error("Failed to fetch project info:", err)
            } finally {
                setLoading(false)
            }
        }
        fetchProjectInfo()
    }, [id])

    const handleProjectUpdated = () => {
        setIsEditModalOpen(false)
        const fetchProjectInfo = async () => {
            if (!id) return
            try {
                const response = await fetch(import.meta.env.VITE_API_URL + `/api/projects/${id}/info`)
                const data = await response.json()
                setProject(data)
            } catch (err) {
                console.error("Failed to fetch project info:", err)
            }
        }
        fetchProjectInfo()
    }

    
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount)
    }

    if (loading) {
        return (
            <div className="p-4">
                <div className="text-center py-8">Loading project...</div>
            </div>
        )
    }

    if (!project) {
        return (
            <div className="p-4">
                <div className="text-center py-8 text-muted-foreground">Project not found</div>
            </div>
        )
    }

    const netBudget = (project.finance?.budget.income || 0) - (project.finance?.budget.expense || 0)
    const netActual = (project.finance?.actual.income || 0) - (project.finance?.actual.expense || 0)
    const netTransaction = (project.finance?.transaction.income || 0) - (project.finance?.transaction.expense || 0)

    return (
        <div className="p-0">
            <Card>
                <CardContent className="p-0">
                    {/* Header */}
                    <div className="bg-card border-b border-border">
                        <div className="max-w-6xl mx-auto px-6 py-4">
                            <div className="grid grid-cols-1 lg:grid-cols-16 gap-4 items-center">
                                {/* Left: Arrow + Project Info */}
                                <div className="lg:col-span-6 flex items-center gap-4">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8 rounded-full flex-shrink-0"
                                        onClick={() => navigate(-1)}
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                    </Button>
                                    <div className="flex flex-col min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="font-mono text-sm text-primary">{project.code}</span>
                                            {project.active && (
                                                <Badge variant="success" className="bg-green-100 text-green-800 hover:bg-green-100">
                                                    Active
                                                </Badge>
                                            )}
                                            {project.done && (
                                                <Badge variant="outline" className="bg-gray-100 text-gray-800 hover:bg-gray-100">
                                                    Done
                                                </Badge>
                                            )}
                                        </div>
                                        <h1 className="text-l font-bold text-card-foreground">{project.title}</h1>
                                        <p className="text-sm text-muted-foreground">{project.typ === "project" ? "Project" : project.typ === "routine" ? "Routine" : "Other"}</p>
                                    </div>
                                </div>
                                {/* Right: Tabs */}
                                <div className="lg:col-span-10 flex items-center justify-end">
                                    <div className="flex items-center gap-6 px-2">
                                        <button
                                            onClick={() => setActiveTab("info")}
                                            className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${
                                                activeTab === "info"
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            <Info className="h-5 w-5" />
                                            <span className="text-sm font-medium">Info</span>
                                        </button>
                                        <button
                                            onClick={() => setActiveTab("budget")}
                                            className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${
                                                activeTab === "budget"
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            <Wallet className="h-5 w-5" />
                                            <span className="text-sm font-medium">Budget</span>
                                        </button>
                                        <button
                                            onClick={() => setActiveTab("actual")}
                                            className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${
                                                activeTab === "actual"
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            <Receipt className="h-5 w-5" />
                                            <span className="text-sm font-medium">Actual</span>
                                        </button>
                                        <button
                                            onClick={() => setActiveTab("transaction")}
                                            className={`flex items-center gap-2 pb-2 border-b-2 transition-colors ${
                                                activeTab === "transaction"
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-muted-foreground hover:text-foreground"
                                            }`}
                                        >
                                            <Receipt className="h-5 w-5" />
                                            <span className="text-sm font-medium">Transaction</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tab Content */}
                    <div className="p-6">
                        {activeTab === "info" && (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Left: Project Info */}
                                <div className="lg:col-span-8">
                                    <h2 className="text-lg font-semibold mb-4">Project info</h2>
                                    <div className="space-y-4 mb-6">
                                        <div className="space-y-1">
                                            <label className="text-sm text-muted-foreground">Title</label>
                                            <div className="text-l font-bold">{project.title}</div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-sm text-muted-foreground">Code</label>
                                                <div className="font-mono text-sm">{project.code}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-sm text-muted-foreground">Type</label>
                                                <div className="capitalize text-sm">{project.typ}</div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-sm text-muted-foreground">Start date</label>
                                                <div className="text-sm">{formatDate(project.stDate)}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-sm text-muted-foreground">End date</label>
                                                <div className="text-sm">{project.endDate ? formatDate(project.endDate) : "Not set"}</div>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-sm text-muted-foreground">Tags</label>
                                            <div className="flex flex-wrap gap-2">
                                                {project.tags.map((tag, index) => (
                                                    <Badge key={index} variant="secondary" className="bg-secondary">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-sm text-muted-foreground">Note</label>
                                            <div className="text-sm whitespace-pre-wrap">{project.note}</div>
                                        </div>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <div className="text-xs text-muted-foreground space-y-1">
                                            <div>Last access {formatDateTime(project.lastAccess)}</div>
                                            <div>{project.updatedBy && `Last updated by ${project.updatedByUsername || project.updatedBy}`}</div>
                                        </div>
                                        <div className="mt-3 border-t p-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setIsEditModalOpen(true)}
                                            >
                                                <Edit className="h-4 w-4 mr-2" />
                                                Edit
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Status & Finance */}
                                <div className="lg:col-span-4 space-y-6">
                                    <div>
                                        <h2 className="text-lg font-semibold mb-4">finance</h2>
                                        <div className="grid grid-cols-2 gap-3 mb-6">
                                            <div className="flex items-center justify-between p-3 rounded-lg border">
                                                <span className="text-sm font-medium">Active</span>
                                                <div className={`h-3 w-3 rounded-full ${project.active ? "bg-green-500" : "bg-gray-400"}`} />
                                            </div>
                                            <div className="flex items-center justify-between p-3 rounded-lg border">
                                                <span className="text-sm font-medium">Done</span>
                                                <div className={`h-3 w-3 rounded-full ${project.done ? "bg-green-500" : "bg-gray-400"}`} />
                                            </div>
                                        </div>

                                        {/* Budget Summary */}
                                        <div className="p-4 rounded-lg border mb-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium">Budget</span>
                                                <span className="font-mono text-sm text-muted-foreground">
                                                    Net {netBudget >= 0 ? "+" : ""}{formatNumber(netBudget)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                                                <div>
                                                    <span className="text-xs text-muted-foreground block">Income</span>
                                                    <span className="text-sm font-medium text-green-600">
                                                        {formatNumber(project.finance?.budget.income || 0)}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xs text-muted-foreground block">Expense</span>
                                                    <span className="text-sm font-medium text-red-600">
                                                        {formatNumber(project.finance?.budget.expense || 0)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actual Summary */}
                                        <div className="p-4 rounded-lg border mb-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium">Actual</span>
                                                <span className="font-mono text-sm text-muted-foreground">
                                                    Net {netActual >= 0 ? "+" : ""}{formatNumber(netActual)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                                                <div>
                                                    <span className="text-xs text-muted-foreground block">Income</span>
                                                    <span className="text-sm font-medium text-green-600">
                                                        {formatNumber(project.finance?.actual.income || 0)}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xs text-muted-foreground block">Expense</span>
                                                    <span className="text-sm font-medium text-red-600">
                                                        {formatNumber(project.finance?.actual.expense || 0)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Transaction Summary */}
                                        <div className="p-4 rounded-lg border">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium">Transaction</span>
                                                <span className="font-mono text-sm text-muted-foreground">
                                                    Net {netTransaction >= 0 ? "+" : ""}{formatNumber(netTransaction)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                                                <div>
                                                    <span className="text-xs text-muted-foreground block">Income</span>
                                                    <span className="text-sm font-medium text-green-600">
                                                        {formatNumber(project.finance?.transaction.income || 0)}
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xs text-muted-foreground block">Expense</span>
                                                    <span className="text-sm font-medium text-red-600">
                                                        {formatNumber(project.finance?.transaction.expense || 0)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "budget" && (
                            <div>
                                <h2 className="text-lg font-semibold mb-4">Budget items</h2>
                                {project.arrBudget.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No budget items yet
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-lg border">
                                        <table className="w-full text-left">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Category</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Description</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Flow</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground text-right">Planned amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {project.arrBudget.map((item, index) => (
                                                    <tr key={index} className="hover:bg-muted/30">
                                                        <td className="px-4 py-3 text-sm">{item}</td>
                                                        <td className="px-4 py-3 text-sm text-muted-foreground">{item}</td>
                                                        <td className="px-4 py-3">
                                                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                                                Income
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm font-mono text-right text-green-600">
                                                            $145,000.00
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "actual" && (
                            <div>
                                <h2 className="text-lg font-semibold mb-4">Actual items</h2>
                                {project.arrActual.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No actual items yet
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-lg border">
                                        <table className="w-full text-left">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Date</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Category</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Description</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Flow</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground text-right">Actual amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {project.arrActual.map((item, index) => (
                                                    <tr key={index} className="hover:bg-muted/30">
                                                        <td className="px-4 py-3 text-sm">{formatDate(item)}</td>
                                                        <td className="px-4 py-3 text-sm">{item}</td>
                                                        <td className="px-4 py-3 text-sm text-muted-foreground">{item}</td>
                                                        <td className="px-4 py-3">
                                                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                                                Income
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm font-mono text-right text-green-600">
                                                            $112,500.00
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "transaction" && (
                            <div>
                                <h2 className="text-lg font-semibold mb-4">Transactions</h2>
                                {project.arrTransaction.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No transactions yet
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto rounded-lg border">
                                        <table className="w-full text-left">
                                            <thead className="bg-muted/50">
                                                <tr>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Reference</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Date</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Counterparty / Memo</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground">Status</th>
                                                    <th className="px-4 py-3 text-sm font-medium text-muted-foreground text-right">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {project.arrTransaction.map((item, index) => (
                                                    <tr key={index} className="hover:bg-muted/30">
                                                        <td className="px-4 py-3 text-sm font-mono">{item}</td>
                                                        <td className="px-4 py-3 text-sm">{formatDate(item)}</td>
                                                        <td className="px-4 py-3 text-sm">{item}</td>
                                                        <td className="px-4 py-3">
                                                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                                                Cleared
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm font-mono text-right text-green-600">
                                                            +$112,500.00
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            <EditProjectForm
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={handleProjectUpdated}
                project={{
                    _id: project._id,
                    code: project.code,
                    title: project.title,
                    note: project.note,
                    active: project.active,
                    done: project.done,
                    typ: project.typ,
                    tags: project.tags,
                    stDate: project.stDate,
                    endDate: project.endDate,
                }}
            />
        </div>
    )
}

export default ProjectDetail