import React, { useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setShowTransactionForm, setEditingTransaction } from "../../store/slices/uiSlice";
import { deleteTransaction } from "../../store/slices/financeSlice";
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../theme/ThemeProvider';
import TransactionForm from './TransactionForm';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Download, 
  Sun, 
  Moon, 
  Search, 
  Plus, 
  Edit2, 
  Trash2 
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Selectors
  const showTransactionForm = useSelector((state) => state.ui.showTransactionForm);
  const editingTransaction = useSelector((state) => state.ui.editingTransaction);
  const categories = useSelector((state) => state.finance.categories);
  const transactions = useSelector((state) => state.finance.transactions);
  const budgets = useSelector((state) => state.finance.budgets);
  
  const isDark = theme === "dark";
  
  // Memoized calculations for better performance
  const { totalIncome, totalExpense, balance, percentageChange } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const bal = income - expense;
    const pctChange = income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0;
    
    return { totalIncome: income, totalExpense: expense, balance: bal, percentageChange: pctChange };
  }, [transactions]);
  
  // Filter transactions for the table
  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const matchesSearch = searchQuery === "" || 
        transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "All" || transaction.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    }).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  }, [transactions, searchQuery, selectedCategory]);
  
  // Generate monthly chart data - FIXED VERSION
  const monthlyData = useMemo(() => {
    if (transactions.length === 0) {
      // If no transactions, show empty chart with current month and previous 5 months
      const currentDate = new Date();
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const result = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthName = months[date.getMonth()];
        const year = date.getFullYear().toString().slice(-2);
        
        result.push({
          month: `${monthName} '${year}`,
          Food: 0,
          Transport: 0,
          Entertainment: 0
        });
      }
      
      return result;
    }
    
    // Get all expense transactions
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    
    if (expenseTransactions.length === 0) {
      // If no expense transactions, show empty chart
      const currentDate = new Date();
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const result = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthName = months[date.getMonth()];
        const year = date.getFullYear().toString().slice(-2);
        
        result.push({
          month: `${monthName} '${year}`,
          Food: 0,
          Transport: 0,
          Entertainment: 0
        });
      }
      
      return result;
    }
    
    // Get all unique months from expense transactions (last 6 months)
    const monthMap = new Map();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Initialize with last 6 months
    const currentDate = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = months[date.getMonth()];
      const year = date.getFullYear().toString().slice(-2);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      monthMap.set(monthKey, {
        month: `${monthName} '${year}`,
        Food: 0,
        Transport: 0,
        Entertainment: 0,
        monthNum: date.getMonth()
      });
    }
    
    // Process expense transactions
    expenseTransactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (monthMap.has(monthKey)) {
        const monthData = monthMap.get(monthKey);
        
        if (transaction.category === 'Food') {
          monthData.Food += transaction.amount;
        } else if (transaction.category === 'Transport') {
          monthData.Transport += transaction.amount;
        } else if (transaction.category === 'Entertainment') {
          monthData.Entertainment += transaction.amount;
        }
      }
    });
    
    // Convert map to array and sort by month number
    return Array.from(monthMap.values())
      .sort((a, b) => a.monthNum - b.monthNum)
      .map(({ month, Food, Transport, Entertainment }) => ({
        month,
        Food,
        Transport,
        Entertainment
      }));
  }, [transactions]);
  
  // Generate category breakdown data
  const categoryData = useMemo(() => {
    const categoryTotals = {};
    
    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
      }
    });
    
    // Convert to array and calculate percentages
    const totalExpense = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);
    
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ 
        name, 
        value,
        percentage: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);
  
  // Filter budgets to only include Food, Transport, and Entertainment
  const filteredBudgets = useMemo(() => {
    return budgets.filter(budget => 
      ['Food', 'Transport', 'Entertainment'].includes(budget.category)
    );
  }, [budgets]);

  const handleLogout = useCallback(async () => {
    setLogoutLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    logout();
    navigate("/login", { replace: true });
    setLogoutLoading(false);
  }, [logout, navigate]);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Handle edit transaction
  const handleEditTransaction = (transaction) => {
    dispatch(setEditingTransaction(transaction));
    dispatch(setShowTransactionForm(true));
  };

  // Handle delete transaction
  const handleDeleteTransaction = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      dispatch(deleteTransaction(id));
    }
  };

  // Handle Add Income button
  const handleAddIncome = () => {
    dispatch(setEditingTransaction({ type: 'income' }));
    dispatch(setShowTransactionForm(true));
  };

  // Handle Add Expense button
  const handleAddExpense = () => {
    dispatch(setEditingTransaction({ type: 'expense' }));
    dispatch(setShowTransactionForm(true));
  };

  // Handle Add Transaction button
  const handleAddTransaction = () => {
    dispatch(setEditingTransaction(null));
    dispatch(setShowTransactionForm(true));
  };

  // Handle CSV export
  const handleExportCSV = () => {
    const headers = ['Date', 'Category', 'Description', 'Amount', 'Type'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        t.category,
        `"${t.description}"`,
        t.amount,
        t.type
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
  };

  // Chart colors
  const categoryColors = {
    'Food': '#fbbf24',
    'Transport': '#ef4444', 
    'Entertainment': '#10b981',
    'Shopping': '#8b5cf6',
    'Bills': '#3b82f6',
    'Others': '#ec4899'
  };

  const pieColors = ['#fbbf24', '#ef4444', '#10b981', '#8b5cf6', '#3b82f6', '#ec4899'];

  // Custom tooltip for line chart
  const CustomLineTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 p-3 rounded-lg border border-gray-700 shadow-lg">
          <p className="font-semibold text-white mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="flex items-center gap-2" style={{ color: entry.color }}>
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className="font-medium">{entry.name}:</span>
              <span>{formatCurrency(entry.value)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 p-4 md:p-6">
      {/* Browser Window Container */}
      <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-7xl mx-auto overflow-hidden">
        {/* Dashboard Content */}
        <div className="bg-gray-900 text-white p-6 max-h-[80vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center text-xl">
                💳
              </div>
              <h1 className="text-2xl font-bold">Personal Finance Dashboard</h1>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleExportCSV}
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors"
                title="Export CSV"
              >
                <Download size={20} />
              </button>
              <button 
                onClick={toggleTheme}
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-gray-800 rounded-lg px-4 py-3 mb-6 flex items-center gap-3">
            <Search size={20} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-300 placeholder-gray-500"
            />
          </div>

          {/* Top Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* Total Balance Card */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="text-gray-400 text-sm mb-2">Total Balance</div>
              <div className="text-3xl font-bold flex items-center justify-between">
                {formatCurrency(balance)}
                <span className={`text-sm font-medium flex items-center gap-1 ${balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {balance >= 0 ? '▲' : '▼'} {percentageChange}%
                </span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-green-400">Income: {formatCurrency(totalIncome)}</span>
                <span className="text-red-400">Expense: {formatCurrency(totalExpense)}</span>
              </div>
            </div>

            {/* Add Income Card */}
            <div className="bg-gray-800 rounded-xl p-6 flex flex-col items-center justify-center">
              <div className="text-gray-400 text-sm mb-4">Add Income</div>
              <button 
                onClick={handleAddIncome}
                className="w-16 h-16 bg-green-600/20 hover:bg-green-600/30 rounded-full flex items-center justify-center transition-colors group border-2 border-green-500"
                title="Add Income"
              >
                <Plus size={28} className="text-green-400 group-hover:text-green-300" />
              </button>
            </div>

            {/* Add Expense Card */}
            <div className="bg-gray-800 rounded-xl p-6 flex flex-col items-center justify-center">
              <div className="text-gray-400 text-sm mb-4">Add Expense</div>
              <button 
                onClick={handleAddExpense}
                className="w-16 h-16 bg-red-600/20 hover:bg-red-600/30 rounded-full flex items-center justify-center transition-colors group border-2 border-red-500"
                title="Add Expense"
              >
                <Plus size={28} className="text-red-400 group-hover:text-red-300" />
              </button>
            </div>

            {/* Transaction Count Card */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="text-gray-400 text-sm mb-2">Transactions</div>
              <div className="text-3xl font-bold">{transactions.length}</div>
              <div className="text-sm text-gray-400 mt-2">
                {transactions.filter(t => t.type === 'income').length} Income · {transactions.filter(t => t.type === 'expense').length} Expense
              </div>
            </div>
          </div>

          {/* Three Sections Side by Side in One Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Monthly Spending Trends Chart */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <div className="text-lg font-semibold">Monthly Spending Trends</div>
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
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      stroke="#9CA3AF"
                      tickFormatter={(value) => value > 0 ? `₹${value}` : '₹0'}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip content={<CustomLineTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="Food" 
                      stroke={categoryColors['Food']} 
                      strokeWidth={2}
                      name="Food"
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Transport" 
                      stroke={categoryColors['Transport']} 
                      strokeWidth={2}
                      name="Transport"
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Entertainment" 
                      stroke={categoryColors['Entertainment']} 
                      strokeWidth={2}
                      name="Entertainment"
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-4 mt-4 flex-wrap">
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

            {/* Category Breakdown Chart */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="text-lg font-semibold">Category Breakdown</div>
              </div>
              <div className="h-64">
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage, value }) => `${name}: ${formatCurrency(value)} (${percentage}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={categoryColors[entry.name] || pieColors[index % pieColors.length]} 
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [formatCurrency(value), 'Amount']}
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          borderColor: '#4B5563',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <div className="text-lg mb-2">No expense data yet</div>
                      <div className="text-sm">Add expense transactions to see breakdown</div>
                    </div>
                  </div>
                )}
              </div>
              {categoryData.length > 0 && (
                <div className="flex flex-col gap-2 mt-4">
                  {categoryData.slice(0, 3).map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded" 
                          style={{ backgroundColor: categoryColors[item.name] || pieColors[index % pieColors.length] }}
                        ></div>
                        <span className="text-sm text-gray-300">{item.name}</span>
                      </div>
                      <span className="text-sm text-gray-300">{formatCurrency(item.value)} ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Budget Management Section */}
            <div className="bg-gray-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="text-lg font-semibold">Budget Management</div>
              </div>
              
              {/* Budget Cards for Food, Transport, Entertainment */}
              <div className="space-y-4">
                {filteredBudgets.length > 0 ? (
                  filteredBudgets.map(budget => {
                    const percentage = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
                    const isOverBudget = percentage > 100;
                    const isNearBudget = percentage > 80 && percentage <= 100;
                    
                    return (
                      <div key={budget.category} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">
                            {budget.category}: {formatCurrency(budget.spent)}/{formatCurrency(budget.limit)} ({percentage.toFixed(0)}%)
                          </span>
                          <div className="flex items-center gap-2">
                            <span className={`text-lg ${isOverBudget ? 'text-red-500' : isNearBudget ? 'text-yellow-500' : 'text-green-500'}`}>
                              {isOverBudget ? '⚠️' : isNearBudget ? '⚠️' : '✓'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="w-full rounded-full h-2 bg-gray-700">
                          <div 
                            className={`h-full rounded-full ${isOverBudget ? 'bg-red-500' : isNearBudget ? 'bg-yellow-500' : 'bg-green-500'}`}
                            style={{ 
                              width: `${Math.min(percentage, 100)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <>
                    {['Food', 'Transport', 'Entertainment'].map(category => (
                      <div key={category} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">
                            {category}: ₹0/₹0 (0%)
                          </span>
                          <span className="text-lg text-gray-500">-</span>
                        </div>
                        <div className="w-full rounded-full h-2 bg-gray-700">
                          <div className="h-full rounded-full bg-gray-600" style={{ width: '0%' }}></div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Expense Tracker Table */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <div className="text-lg font-semibold">Recent Transactions</div>
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={handleAddTransaction}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Plus size={18} />
                  Add Transaction
                </button>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg appearance-none pr-8 transition-colors"
                >
                  <option value="All">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-700">
                    <th className="py-3 px-4 text-left text-sm font-medium">Date</th>
                    <th className="py-3 px-4 text-left text-sm font-medium">Category</th>
                    <th className="py-3 px-4 text-left text-sm font-medium">Description</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-right">Amount</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map(transaction => (
                      <tr key={transaction.id} className="border-b border-gray-700 hover:bg-gray-750 transition-colors">
                        <td className="py-4 px-4 text-gray-300">
                          {new Date(transaction.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded text-xs ${transaction.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {transaction.category}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-300">{transaction.description}</td>
                        <td className={`py-4 px-4 text-right font-medium ${transaction.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleEditTransaction(transaction)}
                              className="w-8 h-8 flex items-center justify-center text-blue-400 hover:bg-gray-700 rounded transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(transaction.id)}
                              className="w-8 h-8 flex items-center justify-center text-red-400 hover:bg-gray-700 rounded transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-400">
                        {transactions.length === 0 ? (
                          <div>
                            <div className="text-lg mb-2">No transactions yet</div>
                            <div className="text-sm">Click "Add Transaction" to get started</div>
                          </div>
                        ) : (
                          "No transactions match your filters"
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* User Profile and Logout Button (Floating) */}
      <div className="fixed top-4 right-4 flex items-center gap-3">
        <div className="text-right hidden md:block">
          <p className="text-sm text-white/80">Welcome</p>
          <p className="font-medium text-white">{user?.displayName || user?.email || 'Guest User'}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold text-white">
          {user?.displayName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'G'}
        </div>
        <button 
          onClick={handleLogout}
          className={`px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors ${logoutLoading ? 'opacity-50 cursor-not-allowed' : ''} text-white`}
          disabled={logoutLoading}
        >
          {logoutLoading ? 'Logging out...' : 'Logout'}
        </button>
      </div>

      {/* Transaction Form Modal */}
      {showTransactionForm && (
        <TransactionForm 
          transaction={editingTransaction}
          categories={categories}
          isDark={true}
        />
      )}
    </div>
  );
};

export default Dashboard;