import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateBudget } from '../../store/slices/financeSlice';
import { X } from 'lucide-react';

const BudgetForm = ({ isDark = true, onClose }) => {
  const dispatch = useDispatch();
  const budgets = useSelector((state) => state.finance.budgets);
  const categories = useSelector((state) => state.finance.categories);
  
  const [formData, setFormData] = useState({
    category: categories[0],
    limit: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.category && formData.limit && !isNaN(formData.limit)) {
      dispatch(updateBudget({ 
        category: formData.category, 
        limit: parseFloat(formData.limit) 
      }));
      onClose();
    }
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value;
    const existingBudget = budgets.find(b => b.category === selectedCategory);
    
    setFormData({
      ...formData,
      category: selectedCategory,
      limit: existingBudget ? existingBudget.limit : ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">
            {budgets.find(b => b.category === formData.category) ? 'Edit Budget' : 'Add Budget'}
          </h3>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-700 rounded"
          >
            <X size={24} className="text-gray-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-2 text-gray-300">Category</label>
            <select
              value={formData.category}
              onChange={handleCategoryChange}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-300">Budget Limit</label>
            <input
              type="number"
              value={formData.limit}
              onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              step="100"
              placeholder="Enter budget amount"
              required
            />
            {budgets.find(b => b.category === formData.category) && (
              <p className="text-gray-400 text-sm mt-1">
                Current: ₹{budgets.find(b => b.category === formData.category)?.limit}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white transition-colors"
            >
              {budgets.find(b => b.category === formData.category) ? 'Update Budget' : 'Add Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetForm;