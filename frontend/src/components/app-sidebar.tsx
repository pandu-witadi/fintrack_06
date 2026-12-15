import * as React from "react"
import { Link, useLocation } from "react-router-dom"
import { LogOut } from "lucide-react"

import { useAuth } from "@/contexts/AuthProvider"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail } from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/mode-toggle"

// This is sample data.
const data = {
    navMain: [
        {
            title: "Dashboard",
            url: "/",
            items: [
                {
                    title: "Dashboard",
                    url: "/",
                }
            ],
        },
        {
            title: "User",
            url: "/users",
            items: [
                {
                    title: "User List",
                    url: "/users",
                }
            ],
        },
        {
            title: "Finance",
            url: "/projects",
            items: [
                {
                    title: "Project List",
                    url: "/projects",
                },
                {
                    title: "Time Actual",
                    url: "/time-actual",
                    isActive: true,
                },
                {
                    title: "Time Transaction",
                    url: "/time-actual",
                }
            ],
        }
    ],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user, logout } = useAuth()
    const location = useLocation()

    const handleLogout = () => {
        logout()
    }

    return (
        <Sidebar {...props}>
            <SidebarHeader>
            </SidebarHeader>
            <SidebarContent>
                {data.navMain.map((item) => (
                    <SidebarGroup key={item.title}>
                        <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {item.items.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            isActive={location.pathname === item.url || (item.url !== '/' && location.pathname.startsWith(item.url))}
                                            render={<Link to={item.url}>{item.title}</Link>}
                                        />
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
            <SidebarFooter>
                <div className="px-2 py-2">
                    <ModeToggle />
                </div>
                {user && (
                    <div className="px-2 py-2">
                        <p className="truncate text-xs text-sidebar-foreground/70">
                            {user.username}
                        </p>
                        <p className="truncate text-xs text-sidebar-foreground/50">
                            {user.role}
                        </p>
                    </div>
                )}
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    variant="default"
                                    size="default"
                                    onClick={handleLogout}
                                >
                                    <LogOut className="mr-2" />
                                    Logout
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}