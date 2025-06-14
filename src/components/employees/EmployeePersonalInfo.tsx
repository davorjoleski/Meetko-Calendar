
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Edit, Calendar, User, Heart, Phone, Mail, MapPin } from 'lucide-react';

interface Employee {
  id: string;
  first_name: string;
  last_name: string | null;
  email: string | null;
  position: string | null;
  department: string | null;
  country: string | null;
  birth_date: string | null;
  gender: string | null;
}

interface EmployeePersonalInfoProps {
  employee: Employee;
}

const EmployeePersonalInfo: React.FC<EmployeePersonalInfoProps> = ({ employee }) => {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateAge = (birthDate: string | null) => {
    if (!birthDate) return 'N/A';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Personal Information</CardTitle>
          <Button variant="ghost" size="sm">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-3">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Date of Birth</div>
            <div className="font-medium text-gray-900">
              {formatDate(employee.birth_date)} • Age {calculateAge(employee.birth_date)}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <User className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Gender</div>
            <div className="font-medium text-gray-900">{employee.gender || 'Male'}</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Heart className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Marital status</div>
            <div className="font-medium text-gray-900">Married</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Phone className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Phone number</div>
            <div className="font-medium text-gray-900 text-blue-600">+1 213-555-7890</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Mail className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Email</div>
            <div className="font-medium text-gray-900 text-blue-600">
              {employee.email || 'john.smith@company.com'}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <MapPin className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Address</div>
            <div className="font-medium text-gray-900">456 Oakwood Avenue, Los Angeles, CA, 90012</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeePersonalInfo;
