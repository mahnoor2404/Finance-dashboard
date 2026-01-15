import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteTransaction } from '../../store/slices/financeSlice';
import { setEditingTransaction, setShowTransactionForm } from '../../store/slices/uiSlice';
import { Edit2, Trash2, TrendingUp, TrendingDown } from 'lucide-react';

const TransactionList = ({ isDark, onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const transactions = useSelector((state) => state.finance.transactions);
  
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const handleEdit = (transaction) => {
    if (onEdit) {
      onEdit(transaction);
    } else {
      dispatch(setEditingTransaction(transaction));
      dispatch(setShowTransactionForm(true));
    }
  };
  
  const handleDelete = (id) => {
    if (onDelete) {
      onDelete(id);
    } else {
      if (window.confirm('Are you sure you want to delete this transaction?')) {
        dispatch(deleteTransaction(id));
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl p-6 ${isDark ? "" : "shadow"}`}>
      
      {recentTransactions.length === 0 ? (
        <p className={`text-center py-8 ${isDark ? "text-gray-400" : "text-gray-500"}`}>No transactions found</p>
      ) : (
        <div className="space-y-3">
          {recentTransactions.map(transaction => (
            <div 
              key={transaction.id} 
              className={`flex items-center justify-between p-4 rounded-lg transition-colors ${isDark ? "bg-gray-700/50 hover:bg-gray-700" : "bg-gray-50 hover:bg-gray-100"}`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${transaction.type === 'income' 
                  ? (isDark ? "bg-green-500/20" : "bg-green-100") 
                  : (isDark ? "bg-red-500/20" : "bg-red-100")}`}
                >
                  {transaction.type === 'income' ? (
                    <TrendingUp className={isDark ? "text-green-400" : "text-green-600"} size={20} />
                  ) : (
                    <TrendingDown className={isDark ? "text-red-400" : "text-red-600"} size={20} />
                  )}
                </div>
                <div>
                  <h4 className="font-medium">{transaction.description}</h4>
                  <div className="flex items-center gap-3 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${isDark ? "bg-gray-800" : "bg-gray-200"}`}>
                      {transaction.category}
                    </span>
                    <span className={isDark ? "text-gray-400" : "text-gray-500"}>
                      {new Date(transaction.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <span className={`font-semibold ${transaction.type === 'income' 
                  ? (isDark ? "text-green-400" : "text-green-600") 
                  : (isDark ? "text-red-400" : "text-red-600")}`}
                >
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEdit(transaction)}
                    className={`p-2 rounded transition-colors ${isDark ? "hover:bg-gray-600" : "hover:bg-gray-200"}`}
                  >
                    <Edit2 size={16} className={isDark ? "text-gray-300" : "text-gray-600"} />
                  </button>
                  <button 
                    onClick={() => handleDelete(transaction.id)}
                    className={`p-2 rounded transition-colors ${isDark ? "hover:bg-gray-600" : "hover:bg-gray-200"}`}
                  >
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TransactionList;