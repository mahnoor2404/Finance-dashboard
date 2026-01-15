import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addTransaction, updateTransaction } from '../../store/slices/financeSlice'; // Fixed import
import { setShowTransactionForm, setEditingTransaction } from '../../store/slices/uiSlice';
import { X } from 'lucide-react';

const TransactionForm = ({ transaction, categories, isDark = true }) => {
  const dispatch = useDispatch();
  
  const defaultFormData = {
    description: '',
    amount: '',
    category: categories && categories.length > 0 ? categories[0] : '',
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
        category: transaction.category || (categories && categories.length > 0 ? categories[0] : ''),
        date: transaction.date || new Date().toISOString().split('T')[0],
        type: transaction.type || 'expense',
      });
    } else if (transaction?.type) {
      // New transaction with specific type (income/expense)
      setFormData({
        ...defaultFormData,
        type: transaction.type,
      });
    } else {
      // New transaction (default to expense)
      setFormData(defaultFormData);
    }
  }, [transaction, categories]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.description.trim()) {
      alert('Please enter description');
      return;
    }

    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      alert('Please enter a valid positive amount');
      return;
    }

    if (!formData.category) {
      alert('Please select a category');
      return;
    }

    const transactionData = {
      id: transaction?.id || `transaction-${Date.now()}`,
      description: formData.description.trim(),
      amount: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      type: formData.type,
    };

    try {
      if (transaction?.id) {
        dispatch(updateTransaction(transactionData)); // Fixed action name
      } else {
        dispatch(addTransaction(transactionData));
      }
      
      // Reset form and close
      setFormData(defaultFormData);
      dispatch(setShowTransactionForm(false));
      dispatch(setEditingTransaction(null));
      
    } catch (error) {
      console.error('Error in form submission:', error);
      // Still close the form even if there's an error
      setFormData(defaultFormData);
      dispatch(setShowTransactionForm(false));
      dispatch(setEditingTransaction(null));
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

  const handleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      type: type
    }));
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
        <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl">
          <div className="text-center text-white">
            <div className="text-xl font-bold mb-4">No Categories</div>
            <div className="mb-6">Please add categories first before creating transactions.</div>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold text-white transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">
            {transaction?.id ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button 
            onClick={handleClose} 
            className="p-1 hover:bg-gray-700 rounded transition-colors"
            type="button"
          >
            <X size={24} className="text-gray-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-2 text-gray-300">Description *</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter transaction description"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-300">Amount (₹) *</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-300">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-300">Type *</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`flex-1 py-2 rounded-lg border transition-colors ${formData.type === 'expense' 
                  ? 'bg-red-500/20 border-red-500 text-red-400' 
                  : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'}`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`flex-1 py-2 rounded-lg border transition-colors ${formData.type === 'income' 
                  ? 'bg-green-500/20 border-green-500 text-green-400' 
                  : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'}`}
              >
                Income
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2 text-gray-300">Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white transition-colors"
            >
              {transaction?.id ? 'Update Transaction' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;