// src/components/dashboard/TransactionForm.jsx
import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addTransaction, updateTransaction } from '../../store/slices/financeSlice';
import { setShowTransactionForm, setEditingTransaction } from '../../store/slices/uiSlice';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth'; // Import useAuth hook

const TransactionForm = ({ transaction, categories, isDark = true }) => {
  const dispatch = useDispatch();
  const { user } = useAuth(); // Get current user
  
  // Income categories (predefined)
  const incomeCategories = ['Salary', 'Freelancer', 'Investment', 'Gift', 'Other Income'];
  
  const defaultFormData = {
    description: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    type: 'expense',
  };
  
  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (transaction && transaction.id) {
      // Editing existing transaction
      setFormData({
        description: transaction.description || '',
        amount: transaction.amount?.toString() || '',
        category: transaction.category || '',
        date: transaction.date || new Date().toISOString().split('T')[0],
        type: transaction.type || 'expense',
      });
    } else if (transaction?.type) {
      // New transaction with specific type
      const initialCategory = transaction.type === 'income' 
        ? incomeCategories[0] 
        : (categories && categories.length > 0 ? categories[0] : '');
      
      setFormData({
        ...defaultFormData,
        type: transaction.type,
        category: initialCategory,
      });
    } else {
      // New transaction (default to expense)
      const initialCategory = categories && categories.length > 0 ? categories[0] : '';
      setFormData({
        ...defaultFormData,
        category: initialCategory,
      });
    }
  }, [transaction, categories]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Get current user ID
    const userId = user?.uid || user?.id;
    
    if (!userId) {
      toast.error('User not authenticated. Please login again.', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }
    
    // Validation
    if (!formData.description.trim()) {
      toast.error('Please enter description', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      toast.error('Please enter a valid positive amount', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    if (!formData.category) {
      toast.error('Please select a category', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    const transactionData = {
      id: transaction?.id || `transaction-${Date.now()}`,
      description: formData.description.trim(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      type: formData.type,
      userId: userId, // Add userId to transaction data
    };

    try {
      if (transaction?.id) {
        dispatch(updateTransaction(transactionData));
        // ADDED: Show update notification
        toast.success(`✅ Transaction updated successfully!`, {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        dispatch(addTransaction(transactionData));
        // ADDED: Show success notification for adding transaction
        toast.success(`✅ ${formData.type === 'income' ? 'Income' : 'Expense'} added successfully!`, {
          position: "top-right",
          autoClose: 3000,
        });
      }
      
      // Reset form and close
      setFormData(defaultFormData);
      dispatch(setShowTransactionForm(false));
      dispatch(setEditingTransaction(null));
      
    } catch (error) {
      console.error('Error in form submission:', error);
      toast.error('Failed to save transaction. Please try again.', {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };

  const handleClose = () => {
    setFormData(defaultFormData);
    dispatch(setShowTransactionForm(false));
    dispatch(setEditingTransaction(null));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Determine which categories to show based on transaction type
  const currentCategories = formData.type === 'income' ? incomeCategories : categories;

  // Handle category change for income (set description to match category)
  const handleCategoryChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'category' && prev.type === 'income' && { description: value })
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 w-full max-w-md shadow-2xl`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {transaction?.id ? 'Edit Transaction' : `Add ${formData.type === 'income' ? 'Income' : 'Expense'}`}
          </h3>
          <button 
            onClick={handleClose} 
            className={`p-1 ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded transition-colors`}
            type="button"
          >
            <X size={24} className={isDark ? "text-gray-300" : "text-gray-500"} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Description field - for income it's a dropdown, for expense it's text input */}
          {formData.type === 'income' ? (
            <div>
              <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Income Source *</label>
              <select
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={`w-full ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                required
              >
                <option value="">Select income source</option>
                {incomeCategories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Description *</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className={`w-full ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter expense description"
                required
              />
            </div>
          )}

          {/* Amount field - Changed from ₹ to PKR */}
          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Amount (PKR) *</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              className={`w-full ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              min="0.01"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>

          {/* Category field - for income, category is same as description */}
          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {formData.type === 'income' ? 'Income Type *' : 'Category *'}
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleCategoryChange}
              className={`w-full ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            >
              <option value="">Select {formData.type === 'income' ? 'income type' : 'category'}</option>
              {currentCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Type field - hidden (determined by which button was clicked) */}
          <input type="hidden" name="type" value={formData.type} />

          {/* Date field */}
          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              max={new Date().toISOString().split('T')[0]}
              onChange={handleInputChange}
              className={`w-full ${isDark ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className={`flex-1 py-3 ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} rounded-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'} transition-colors`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 rounded-lg font-semibold text-white transition-colors ${formData.type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {transaction?.id ? 'Update' : 'Add'} {formData.type === 'income' ? 'Income' : 'Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;