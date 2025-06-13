
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../integrations/supabase/client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { User, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';

const UserSwitcher = () => {
  const { user, switchUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  // Fetch all users from the database
  const { data: users, isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: async () => {
      console.log('Fetching all users from Supabase...');
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('full_name', { ascending: true });
      
      if (error) {
        console.error('Error fetching users:', error);
        throw error;
      }
      
      console.log('All users fetched successfully:', data);
      return data;
    },
  });

  const currentUser = user;

  if (isLoading) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-600 animate-pulse" />
          <span className="text-sm text-gray-600">Loading users...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center justify-between w-full p-3 text-left hover:bg-gray-50"
          >
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-600" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-700">
                  {currentUser?.full_name || 'Select User'}
                </span>
                {currentUser?.role && (
                  <span className="text-xs text-gray-500 capitalize">
                    {currentUser.role.replace('_', ' ')}
                  </span>
                )}
              </div>
            </div>
            {isOpen ? (
              <ChevronUp className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-3 pt-0">
          <Select 
            value={currentUser?.id || ''} 
            onValueChange={(userId) => {
              const selectedUser = users?.find(u => u.id === userId);
              if (selectedUser) {
                switchUser(selectedUser);
              }
            }}
          >
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select user" />
            </SelectTrigger>
            <SelectContent>
              {users?.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.full_name}</span>
                    <span className="text-xs text-gray-500">{user.email}</span>
                    <span className="text-xs text-blue-600 capitalize">
                      {user.role?.replace('_', ' ')}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};

export default UserSwitcher;
