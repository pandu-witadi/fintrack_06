import { toast as toastManager } from "@/components/ui/toast"

interface ToastOptions {
    title?: string
    description?: string
    type?: "success" | "info" | "warning" | "error" | "loading"
}

// Toast manager: Displays a toast with optional title, description, and type (success/error/warning/info/loading).
export function toast(options: ToastOptions = {}) {
    const { title, description, type = "success" } = options

    toastManager.add({
        title,
        description,
        type,
    })
}

// Success toast: Displays a success toast with optional description.
export function successToast(message: string, description?: string) {
    toast({ title: message, description, type: "success" })
}

// Error toast: Displays an error toast with optional description.
export function errorToast(message: string, description?: string) {
    toast({ title: message, description, type: "error" })
}

// Info toast: Displays an informational toast with optional description.
export function infoToast(message: string, description?: string) {
    toast({ title: message, description, type: "info" })
}

// Warning toast: Displays a warning toast with optional description.
export function warningToast(message: string, description?: string) {
    toast({ title: message, description, type: "warning" })
}

// Confirm toast: Displays a warning toast with a Confirm button, returns a Promise that resolves to true when confirmed.
export function confirmToast(title: string, description: string): Promise<boolean> {
    return new Promise((resolve) => {
        const id = toastManager.add({
            title,
            description,
            type: "warning",
            actionProps: {
                children: "Confirm",
                onClick: () => {
                    toastManager.close(id)
                    resolve(true)
                },
            },
        })
    })
}