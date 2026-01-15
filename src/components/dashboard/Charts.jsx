import React from 'react';
import { useSelector } from 'react-redux';
import { 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { selectMonthlyCategoryData, selectCategoryBreakdown } from '../../store/slices/financeSlice';

const Charts = () => {
  const monthlyData = useSelector(selectMonthlyCategoryData);
  const categoryBreakdown = useSelector(selectCategoryBreakdown);
  
  // Filter out Salary from pie data
  const pieData = categoryBreakdown.filter(item => item.name !== 'Salary');

  // Chart colors
  const pieColors = ['#fbbf24', '#ef4444', '#10b981', '#8b5cf6', '#3b82f6', '#ec4899'];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
          <p className="font-semibold text-white">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Monthly Trends Chart */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="text-lg font-semibold text-white">Monthly Spending Trends</div>
            <div className="text-gray-400 text-sm">Last 6 months</div>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="month" 
                stroke="#9CA3AF"
              />
              <YAxis 
                stroke="#9CA3AF"
                tickFormatter={(value) => `₹${value/1000}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="Food" 
                stroke="#fbbf24" 
                strokeWidth={2}
                name="Food"
              />
              <Line 
                type="monotone" 
                dataKey="Transport" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="Transport"
              />
              <Line 
                type="monotone" 
                dataKey="Entertainment" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Entertainment"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-300">Food</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-300">Transport</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-300">Entertainment</span>
          </div>
        </div>
      </div>

      {/* Category Breakdown Pie Chart */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="text-lg font-semibold text-white mb-6">Category Breakdown</div>
        <div className="h-64">
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <div className="text-lg mb-2">No data yet</div>
                <div className="text-sm">Add transactions to see category breakdown</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Charts;