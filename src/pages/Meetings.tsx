
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import RoleBasedSidebar from '../components/layout/RoleBasedSidebar';
import MeetingTable from '../components/meetings/MeetingTable';
import MeetingFilters from '../components/meetings/MeetingFilters';
import RoleSwitcher from '../components/RoleSwitcher';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Plus, Download } from 'lucide-react';

const Meetings = () => {
  const { userRole } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  if (!userRole) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <RoleSwitcher />
      <RoleBasedSidebar userRole={userRole} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Meetings</h1>
              <p className="text-gray-600">Track and manage one-on-one meetings</p>
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" className="flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </Button>
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Schedule Meeting</span>
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search meetings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <MeetingFilters
                selectedEmployee={selectedEmployee}
                selectedStatus={selectedStatus}
                onEmployeeChange={setSelectedEmployee}
                onStatusChange={setSelectedStatus}
              />
            </div>
          </div>

          {/* Meeting Table */}
          <MeetingTable
            searchTerm={searchTerm}
            selectedEmployee={selectedEmployee}
            selectedStatus={selectedStatus}
          />
        </div>
      </div>
    </div>
  );
};

export default Meetings;
