import React from 'react';
import { User } from 'lucide-react';

const complianceData = [
  { name: 'Sarah Johnson', completion: 92, status: 'good' },
  { name: 'Mike Chen', completion: 85, status: 'good' },
  { name: 'Emily Davis', completion: 78, status: 'warning' },
  { name: 'John Smith', completion: 65, status: 'warning' },
  { name: 'Lisa Brown', completion: 45, status: 'poor' },
];

const MeetingCompliance = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Meeting Compliance</h3>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option>This Quarter</option>
          <option>This Month</option>
        </select>
      </div>
      
      <div className="space-y-4">
        {complianceData.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-900">{item.name}</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex-1 bg-gray-200 rounded-full h-2 w-24">
                <div 
                  className={`h-2 rounded-full ${
                    item.status === 'good' ? 'bg-green-500' :
                    item.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${item.completion}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900 w-10 text-right">
                {item.completion}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MeetingCompliance;
