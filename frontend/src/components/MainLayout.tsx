import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Outlet, useLocation } from "react-router-dom"

const pathToTitle: Record<string, string> = {
    "/projects": "Project List",
    "/users": "User List",
    "/time-actual": "Time Actual",
}

export function MainLayout() {
    const location = useLocation()

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <SidebarTrigger className="-ml-1" />
                    <h1 className="text-base font-semibold">{pathToTitle[location.pathname] || "Dashboard"}</h1>
                </header>
                <div className="flex-1 overflow-auto p-4">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}