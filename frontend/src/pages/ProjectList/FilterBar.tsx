import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PlusIcon } from "lucide-react"

interface FilterBarProps {
    searchFilter: string
    setSearchFilter: (val: string) => void
    typFilter: string
    setTypFilter: (val: string) => void
    activeFilter: string
    setActiveFilter: (val: string) => void
    doneFilter: string
    setDoneFilter: (val: string) => void
    yearFilter: string
    setYearFilter: (val: string) => void
    tagFilter: string
    setTagFilter: (val: string) => void
    isAddProjectOpen: boolean
    setIsAddProjectOpen: (val: boolean) => void
}

export const FilterBar = ({
    searchFilter,
    setSearchFilter,
    typFilter,
    setTypFilter,
    activeFilter,
    setActiveFilter,
    doneFilter,
    setDoneFilter,
    yearFilter,
    setYearFilter,
    tagFilter,
    setTagFilter,
    setIsAddProjectOpen,
}: FilterBarProps) => {
    const typs = ["project", "routine", "other"]
    const currentYear = new Date().getFullYear()
    const years = Array.from({ length: 8 }, (_, i) => currentYear - i)

    return (
        <div className="flex flex-wrap gap-4 mb-4 items-center">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8" onClick={() => setIsAddProjectOpen(true)}>
                    <PlusIcon className="mr-2 h-4 w-4" />
                    Project
                </Button>
            </div>
            <div className="flex-1 min-w-[200px]">
                <Input
                    type="text"
                    placeholder="Search by code or title..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full h-8"
                />
            </div>
            <div className="flex-1 min-w-[200px]">
                <Input
                    type="text"
                    placeholder="Tags (comma-separated)..."
                    value={tagFilter}
                    onChange={(e) => setTagFilter(e.target.value)}
                    className="w-full h-8"
                />
            </div>
            <div className="w-[120px]">
                <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Year</option>
                    {years.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
            </div>
            <div className="w-[150px]">
                <select
                    value={typFilter}
                    onChange={(e) => setTypFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Types</option>
                    {typs.map((typ) => (
                        <option key={typ} value={typ}>
                            {typ.charAt(0).toUpperCase() + typ.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
            <div className="w-[120px]">
                <select
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Active</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                </select>
            </div>
            <div className="w-[120px]">
                <select
                    value={doneFilter}
                    onChange={(e) => setDoneFilter(e.target.value)}
                    className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <option value="">All Done</option>
                    <option value="true">Done</option>
                    <option value="false">Pending</option>
                </select>
            </div>
         
            
        </div>
    )
}