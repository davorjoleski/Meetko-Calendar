import React, { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Employee {
    id: string
    first_name: string
    last_name: string
    email: string
}

interface EmployeeAutocompleteProps {
    employees: Employee[]
    value?: string
    onValueChange: (value: string) => void
    placeholder?: string
    disabled?: boolean
    className?: string
}

export function EmployeeAutocomplete({
    employees,
    value,
    onValueChange,
    placeholder = "Select an employee",
    disabled = false,
    className
}: EmployeeAutocompleteProps) {
    const [open, setOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")

    const selectedEmployee = employees.find(employee => employee.id === value)

    const filteredEmployees = employees.filter(employee => {
        if (!searchTerm) return true
        const searchLower = searchTerm.toLowerCase()
        const fullName = `${employee.first_name} ${employee.last_name}`.toLowerCase()
        const email = employee.email?.toLowerCase() || ''

        return fullName.includes(searchLower) ||
            employee.first_name?.toLowerCase().includes(searchLower) ||
            employee.last_name?.toLowerCase().includes(searchLower) ||
            email.includes(searchLower)
    })


    return (
        <div className="relative w-full">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                disabled={disabled}
                className={cn(
                    "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
            >
                {selectedEmployee ? (
                    <span className="truncate">
                        {selectedEmployee.first_name} {selectedEmployee.last_name} ({selectedEmployee.email})
                    </span>
                ) : (
                    <span className="text-muted-foreground">{placeholder}</span>
                )}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </button>

            {open && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-80 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md">
                    <div className="border-b p-2">
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-md bg-transparent py-2 px-3 text-sm outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                        {filteredEmployees.length === 0 ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                                No employee found.
                            </div>
                        ) : (
                            <div className="p-1">
                                {filteredEmployees.map((employee) => (
                                    <div
                                        key={employee.id}
                                        onClick={() => {
                                            onValueChange(employee.id === value ? "" : employee.id)
                                            setOpen(false)
                                            setSearchTerm("")
                                        }}
                                        className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === employee.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        <div className="flex flex-col">
                                            <span className="font-medium">
                                                {employee.first_name} {employee.last_name}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                {employee.email}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
