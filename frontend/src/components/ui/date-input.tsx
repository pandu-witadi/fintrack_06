import { forwardRef, useCallback, useState, useEffect } from "react"
import { Input } from "./input"

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    value?: string
    onChange?: (value: string | undefined) => void
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
    ({ value, onChange, ...props }, ref) => {
        // Convert YYYY/MM/DD to YYYY-MM-DD for native date input
        const dateValue = value ? value.replace(/\//g, "-") : ""

        useEffect(() => {
            // Update display when value changes from parent
            if (value) {
                // Keep internal value in YYYY-MM-DD format for date input
            }
        }, [value])

        const handleChange = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const rawValue = e.target.value
                // Convert YYYY-MM-DD (native date format) to YYYY/MM/DD for display
                const displayValue = rawValue.replace(/-/g, "/")
                onChange?.(rawValue || undefined)
            },
            [onChange]
        )

        return (
            <Input
                ref={ref}
                value={dateValue}
                onChange={handleChange}
                type="date"
                {...props}
            />
        )
    }
)

DateInput.displayName = "DateInput"