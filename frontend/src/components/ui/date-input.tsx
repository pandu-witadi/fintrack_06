import { forwardRef, useCallback } from "react"
import { Input } from "./input"

interface DateInputProps {
    value?: string
    onChange?: (value: string | undefined) => void
    id?: string
    className?: string
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
    ({ value, onChange, id, className, ...props }, ref) => {
        // Date value is already in YYYY-MM-DD format from backend
        // Use it directly for native date input
        const dateValue = value || ""

        const handleChange = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const rawValue = e.target.value
                // rawValue is already in YYYY-MM-DD format (native date input format)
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
                id={id}
                className={className}
                {...props}
            />
        )
    }
)

DateInput.displayName = "DateInput"