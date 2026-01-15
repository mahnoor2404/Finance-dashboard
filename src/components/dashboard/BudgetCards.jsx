import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateBudget } from '../../store/slices/financeSlice';
import { Edit2 } from 'lucide-react';

const BudgetCards = ({ isDark }) => {
  const dispatch = useDispatch();
  const budgets = useSelector((state) => state.finance.budgets);
  const [editingBudget, setEditingBudget] = useState(null);
  const [editAmount, setEditAmount] = useState('');

  const handleEdit = (budget) => {
    setEditingBudget(budget.category);
    setEditAmount(budget.limit);
  };

  const handleSave = (category) => {
    if (editAmount && !isNaN(editAmount)) {
      dispatch(updateBudget({ category, limit: parseFloat(editAmount) }));
    }
    setEditingBudget(null);
  };

  const handleCancel = () => {
    setEditingBudget(null);
    setEditAmount('');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {budgets.map(budget => {
        const percentage = (budget.spent / budget.limit) * 100;
        const isOverBudget = percentage > 100;
        const isNearBudget = percentage > 80 && percentage <= 100;
        
        return (
          <div key={budget.category} className="space-y-2">
            <div className="flex justify-between items-center">
              {editingBudget === budget.category ? (
                <div className="flex items-center gap-2">
                  <span className="font-medium">{budget.category}:</span>
                  <input
                    type="number"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className={`w-32 rounded px-2 py-1 ${isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900"}`}
                    autoFocus
                  />
                  <button 
                    onClick={() => handleSave(budget.category)}
                    className="text-green-500 hover:text-green-400 text-sm"
                  >
                    Save
                  </button>
                  <button 
                    onClick={handleCancel}
                    className={isDark ? "text-gray-400 hover:text-gray-300 text-sm" : "text-gray-500 hover:text-gray-700 text-sm"}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span className="font-medium">
                    {budget.category}: {formatCurrency(budget.spent)}/{formatCurrency(budget.limit)} ({percentage.toFixed(0)}%)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg ${isOverBudget ? 'text-red-500' : isNearBudget ? 'text-yellow-500' : 'text-green-500'}`}>
                      {isOverBudget ? '⚠️' : isNearBudget ? '⚠️' : '✓'}
                    </span>
                    <button 
                      onClick={() => handleEdit(budget)}
                      className={isDark ? "text-gray-400 hover:text-gray-300" : "text-gray-500 hover:text-gray-700"}
                      title="Edit budget"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
            
            {/* Progress Bar */}
            <div className={`w-full rounded-full h-2 ${isDark ? "bg-gray-700" : "bg-gray-200"}`}>
              <div 
                className={`h-full rounded-full ${isOverBudget ? 'bg-red-500' : isNearBudget ? 'bg-yellow-500' : 'bg-green-500'}`}
                style={{ 
                  width: `${Math.min(percentage, 100)}%`,
                }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BudgetCards;