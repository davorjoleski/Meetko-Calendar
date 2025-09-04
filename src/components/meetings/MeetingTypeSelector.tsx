import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMeetingTypes } from '@/hooks/useMeetingTypes';
import type { MeetingType } from '@/integrations/supabase/types';

interface MeetingTypeSelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const MeetingTypeSelector: React.FC<MeetingTypeSelectorProps> = ({
  value,
  onValueChange,
  placeholder = "Select meeting type",
  disabled = false
}) => {
  const { data: meetingTypes = [], isLoading } = useMeetingTypes();

  if (isLoading) {
    return (
      <Select disabled>
        <SelectTrigger>
          <SelectValue placeholder="Loading meeting types..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {meetingTypes.map((type: MeetingType) => (
          <SelectItem key={type.id} value={type.id}>
            {type.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default MeetingTypeSelector;
