
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ExternalLink } from 'lucide-react';

const EmployeeCurrentProjects = () => {
  const projects = [
    {
      id: 1,
      name: 'Q2 Product Launch Campaign',
      description: 'Developing and executing a marketing strategy for a...',
      deadline: 'April 30, 2025',
      priority: 'High',
      progress: 90,
      color: 'bg-purple-500'
    },
    {
      id: 2,
      name: 'SEO Optimization Strategy',
      description: 'Enhancing website SEO, improving keyword rankings, a...',
      deadline: 'Feb 10, 2025',
      priority: 'High',
      progress: 50,
      color: 'bg-red-500'
    },
    {
      id: 3,
      name: 'Email Marketing Sequence',
      description: 'Draft and automate a sequence of marketing emails fo...',
      deadline: 'Feb 25, 2025',
      priority: 'Low',
      progress: 20,
      color: 'bg-green-500'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Current Projects & Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${project.color} rounded-lg flex items-center justify-center`}>
                    <span className="text-white text-sm font-bold">
                      {project.name.split(' ').slice(0, 2).map(word => word[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{project.name}</h4>
                    <p className="text-sm text-gray-500">{project.description}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
              </div>
              
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4">
                  <div className="text-sm">
                    <span className="text-gray-500">Deadline:</span>
                    <span className="font-medium text-gray-900 ml-1">{project.deadline}</span>
                  </div>
                  <Badge variant="secondary" className={getPriorityColor(project.priority)}>
                    {project.priority}
                  </Badge>
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Progress:</span>
                  <span className="font-medium text-gray-900 ml-1">{project.progress}%</span>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default EmployeeCurrentProjects;
