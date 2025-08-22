import React, { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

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

    const selectedEmployee = employees.find(employee => employee.id === value)

    const filterEmployee = (value: string, search: string) => {
        const employee = employees.find(emp => emp.id === value)
        if (!employee) return 0

        const searchLower = search.toLowerCase()
        const fullName = `${employee.first_name} ${employee.last_name}`.toLowerCase()
        const email = employee.email?.toLowerCase() || ''

        const matches = fullName.includes(searchLower) ||
            employee.first_name?.toLowerCase().includes(searchLower) ||
            employee.last_name?.toLowerCase().includes(searchLower) ||
            email.includes(searchLower)

        return matches ? 1 : 0
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full justify-between",
                        className
                    )}
                    disabled={disabled}
                >
                    {selectedEmployee ? (
                        <span className="truncate">
                            {selectedEmployee.first_name} {selectedEmployee.last_name} ({selectedEmployee.email})
                        </span>
                    ) : (
                        <span className="text-muted-foreground">{placeholder}</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent 
                className="w-full p-0 max-h-96" 
                style={{ width: 'var(--radix-popover-trigger-width)' }}
                align="start"
                sideOffset={4}
            >
                <Command filter={filterEmployee} shouldFilter={true}>
                    <CommandInput placeholder="Search by name or email..." className="border-b" />
                    <div className="max-h-72 overflow-y-scroll overflow-x-hidden">
                        <CommandList>
                            <CommandEmpty>No employee found.</CommandEmpty>
                            <CommandGroup>
                                {employees.map((employee) => (
                                    <CommandItem
                                        key={employee.id}
                                        value={employee.id}
                                        onSelect={(currentValue) => {
                                            onValueChange(currentValue === value ? "" : currentValue)
                                            setOpen(false)
                                        }}
                                        className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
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
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </div>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
