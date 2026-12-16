import { forwardRef, useCallback, useState, useEffect } from "react"
import { Input } from "./input"

interface DateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    value?: string
    onChange?: (value: string) => void
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
    ({ value, onChange, ...props }, ref) => {
        const [displayValue, setDisplayValue] = useState(value || "")

        useEffect(() => {
            if (value) {
                // Convert YYYY-MM-DD to YYYY/MM/DD for display
                setDisplayValue(value.replace(/-/g, "/"))
            } else {
                setDisplayValue("")
            }
        }, [value])

        const handleChange = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const rawValue = e.target.value
                // Convert YYYY/MM/DD to YYYY-MM-DD for storage
                const normalizedValue = rawValue.replace(/\//g, "-")
                setDisplayValue(rawValue)
                onChange?.(normalizedValue)
            },
            [onChange]
        )

        return (
            <Input
                ref={ref}
                value={displayValue}
                onChange={handleChange}
                placeholder="YYYY/MM/DD"
                type="text"
                inputMode="numeric"
                {...props}
            />
        )
    }
)

DateInput.displayName = "DateInput"