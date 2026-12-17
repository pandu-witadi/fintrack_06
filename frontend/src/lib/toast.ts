import { toast as toastManager } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"

interface ToastOptions {
    title?: string
    description?: string
    type?: "success" | "info" | "warning" | "error" | "loading"
    duration?: number
}

const defaultDuration = 3000

export function toast(options: ToastOptions = {}) {
    const { title, description, type = "success", duration = defaultDuration } = options

    toastManager.add({
        title,
        description,
        type,
        duration,
    })
}

export function successToast(message: string, description?: string) {
    toast({ title: message, description, type: "success" })
}

export function errorToast(message: string, description?: string) {
    toast({ title: message, description, type: "error" })
}

export function infoToast(message: string, description?: string) {
    toast({ title: message, description, type: "info" })
}

export function warningToast(message: string, description?: string) {
    toast({ title: message, description, type: "warning" })
}

export function confirmToast(title: string, description: string): Promise<boolean> {
    return new Promise((resolve) => {
        const id = toastManager.add({
            title,
            description,
            type: "warning",
            duration: 0,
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