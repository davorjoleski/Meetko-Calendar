import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

export type ImportanceType = 'internal' | 'client' | 'sales' | 'personal' | 'informative'

interface ImportanceSelectorProps {
  value?: ImportanceType | null
  onChange: (importance: ImportanceType) => void
  disabled?: boolean
}

const ImportanceSelector = ({ value, onChange, disabled }: ImportanceSelectorProps) => {
  const getImportanceColor = (importance: ImportanceType) => {
    switch (importance) {
      case 'client':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'sales':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'internal':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'personal':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'informative':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getImportanceLabel = (importance: ImportanceType) => {
    switch (importance) {
      case 'client':
        return 'Client'
      case 'sales':
        return 'Sales'
      case 'internal':
        return 'Internal'
      case 'personal':
        return 'Personal'
      case 'informative':
        return 'Informative'
      default:
        return importance
    }
  }

  return (
    <div className="flex items-center gap-2">
      {value && (
        <Badge className={getImportanceColor(value)}>
          {getImportanceLabel(value)}
        </Badge>
      )}
      <Select 
        value={value || ''} 
        onValueChange={(v) => onChange(v as ImportanceType)}
        disabled={disabled}
      >
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Set priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="client">🔴 Client</SelectItem>
          <SelectItem value="sales">🟠 Sales</SelectItem>
          <SelectItem value="internal">🔵 Internal</SelectItem>
          <SelectItem value="personal">🟢 Personal</SelectItem>
          <SelectItem value="informative">⚪ Informative</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export default ImportanceSelector
