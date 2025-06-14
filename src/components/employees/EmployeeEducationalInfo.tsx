
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Edit, GraduationCap, Award, BookOpen, Trophy } from 'lucide-react';

const EmployeeEducationalInfo = () => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Educational Information</CardTitle>
          <Button variant="ghost" size="sm">
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-3">
          <GraduationCap className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Major</div>
            <div className="font-medium text-gray-900">Master of Business Administration (MBA) - Marketing</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <BookOpen className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">University</div>
            <div className="font-medium text-gray-900">University of Southern California (USC)</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Award className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Year</div>
            <div className="font-medium text-gray-900">2010 - 2012</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Trophy className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">GPA</div>
            <div className="font-medium text-gray-900 text-blue-600">3.8 / 4.0</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Award className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Honors</div>
            <div className="font-medium text-gray-900">Cum Laude, Best Marketing Capstone Project</div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <BookOpen className="w-4 h-4 text-gray-400" />
          <div className="flex-1">
            <div className="text-sm text-gray-500">Key Courses</div>
            <div className="font-medium text-gray-900">Market Research, Advertising Strategies</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeeEducationalInfo;
