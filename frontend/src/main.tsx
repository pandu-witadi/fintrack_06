import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { AuthProvider } from "@/contexts/AuthProvider"
import { Toaster } from "@/components/ui/toast"

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ThemeProvider>
            <AuthProvider>
                <App />
                <Toaster />
            </AuthProvider>
        </ThemeProvider>
    </StrictMode>
)