import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Video, MapPin } from 'lucide-react';
import type { MeetingLocation } from '@/integrations/supabase/types';

interface LocationSelectorProps {
  value?: MeetingLocation;
  onValueChange: (value: MeetingLocation) => void;
  placeholder?: string;
  disabled?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  value,
  onValueChange,
  placeholder = "Select location",
  disabled = false
}) => {
  return (
    <Select 
      value={value || undefined} 
      onValueChange={(val) => onValueChange(val as MeetingLocation)} 
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="online">
          <div className="flex items-center space-x-2">
            <Video className="w-4 h-4 text-blue-500" />
            <span>Online</span>
          </div>
        </SelectItem>
        <SelectItem value="in_person">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-green-500" />
            <span>In-Person</span>
          </div>
        </SelectItem>
      </SelectContent>
    </Select>
  );
};

export default LocationSelector;
