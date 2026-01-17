import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setShowTransactionForm, setEditingTransaction } from "../../store/slices/uiSlice";
import { deleteTransaction, updateBudget, addTransaction, loadUserData } from "../../store/slices/financeSlice";
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../theme/ThemeProvider';
import TransactionForm from './TransactionForm';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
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
  Upload,
  FileText,
  Sun, 
  Moon, 
  Search, 
  Plus, 
  Edit2, 
  Trash2,
  Menu,
  X,
  LogOut,
  Target,
  TrendingUp,
  TrendingDown,
  BarChart2,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  ArrowUpDown,
  Calendar,
  DollarSign,
  IndianRupee
} from 'lucide-react';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user, logout, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgetCategory, setBudgetCategory] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'amount'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'
  
  // Get current user ID
  const userId = user?.uid || user?.id || '';
  
  // State to track if welcome has been shown in this session
  const [welcomeShown, setWelcomeShown] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Load user data when component mounts or user changes
  useEffect(() => {
    if (user?.uid) {
      console.log('Loading user data for:', user.uid);
      dispatch(loadUserData(user.uid));
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login", { replace: true });
    }
  }, [user, isLoading, navigate]);

  // Welcome notification effect - FIXED VERSION
  useEffect(() => {
    if (user && !isLoading && !welcomeShown) {
      // Check session storage for this session
      const sessionKey = `welcome_shown_${user.uid}`;
      const hasShown = sessionStorage.getItem(sessionKey);
      
      if (!hasShown) {
        // Show welcome notification
        toast.success(`🎉 Welcome to your Dashboard, ${user.displayName || 'User'}!`, {
          position: "top-left",
          autoClose: 4000,
          toastId: `welcome_${user.uid}`,
          onOpen: () => {
            // Mark as shown in session storage
            sessionStorage.setItem(sessionKey, 'true');
            setWelcomeShown(true);
          }
        });
      } else {
        setWelcomeShown(true);
      }
    }
  }, [user, isLoading, welcomeShown]);

  const showTransactionForm = useSelector((state) => state.ui.showTransactionForm);
  const editingTransaction = useSelector((state) => state.ui.editingTransaction);
  const categories = useSelector((state) => state.finance.categories);
  const allTransactions = useSelector((state) => state.finance.transactions);
  const allBudgets = useSelector((state) => state.finance.budgets);
  
  // Filter transactions by current user
  const userTransactions = useMemo(() => {
    return allTransactions.filter(t => t.userId === userId);
  }, [allTransactions, userId]);
  
  // Filter budgets by current user
  const userBudgets = useMemo(() => {
    return allBudgets.filter(b => b.userId === userId);
  }, [allBudgets, userId]);
  
  const isDark = theme === "dark";
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-800 dark:text-white">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }
  
  // Debug logging
  useEffect(() => {
    console.log('Dashboard state:', {
      isMobile,
      userTransactions: userTransactions.length,
      userBudgets: userBudgets.length,
      isDark,
      windowWidth: window.innerWidth
    });
  }, [isMobile, userTransactions, userBudgets, isDark]);
  
  const { totalIncome, totalExpense, balance, percentageChange } = useMemo(() => {
    const income = userTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const expense = userTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const bal = income - expense;
    const pctChange = income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0;
    
    return { totalIncome: income, totalExpense: expense, balance: bal, percentageChange: pctChange };
  }, [userTransactions]);
  
  const filteredTransactions = useMemo(() => {
    return userTransactions.filter(transaction => {
      const matchesSearch = searchQuery === "" || 
        transaction.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = selectedType === "All Types" || 
        (selectedType === "Income" && transaction.type === 'income') ||
        (selectedType === "Expense" && transaction.type === 'expense');
      
      return matchesSearch && matchesType;
    }).sort((a, b) => {
      if (sortBy === 'date') {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      } else if (sortBy === 'amount') {
        return sortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount;
      }
      return 0;
    }).slice(0, 5);
  }, [userTransactions, searchQuery, selectedType, sortBy, sortOrder]);
  
  const hasData = useMemo(() => {
    return userTransactions.length > 0 || userBudgets.some(budget => budget.limit > 0);
  }, [userTransactions, userBudgets]);

  const monthlyData = useMemo(() => {
    if (userTransactions.length === 0) {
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
    
    const expenseTransactions = userTransactions.filter(t => t.type === 'expense');
    
    if (expenseTransactions.length === 0) {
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
    
    const monthMap = new Map();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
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
    
    return Array.from(monthMap.values())
      .sort((a, b) => a.monthNum - b.monthNum)
      .map(({ month, Food, Transport, Entertainment }) => ({
        month,
        Food,
        Transport,
        Entertainment
      }));
  }, [userTransactions]);
  
  const categoryData = useMemo(() => {
    const categoryTotals = {};
    
    userTransactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
      }
    });
    
    const totalExpense = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);
    
    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ 
        name, 
        value,
        percentage: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0
      }))
      .sort((a, b) => b.value - a.value);
  }, [userTransactions]);
  
  const categoryExpenses = useMemo(() => {
    const expenses = {};
    userTransactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        expenses[transaction.category] = (expenses[transaction.category] || 0) + transaction.amount;
      }
    });
    return expenses;
  }, [userTransactions]);

  const budgetVsActualData = useMemo(() => {
    const data = [];
    
    userBudgets.forEach(budget => {
      const actualSpending = categoryExpenses[budget.category] || 0;
      const budgetLimit = budget.limit;
      
      if (budgetLimit > 0) {
        const percentage = budgetLimit > 0 ? (actualSpending / budgetLimit) * 100 : 0;
        const status = percentage > 100 ? 'over' : percentage > 80 ? 'near' : 'under';
        
        data.push({
          name: budget.category,
          budget: budgetLimit,
          actual: actualSpending,
          remaining: Math.max(0, budgetLimit - actualSpending),
          percentage: percentage.toFixed(1),
          status: status
        });
      }
    });
    
    return data.sort((a, b) => b.budget - a.budget);
  }, [userBudgets, categoryExpenses]);

  const hasActiveBudgets = useMemo(() => {
    return userBudgets.some(budget => budget.limit > 0);
  }, [userBudgets]);

  const spendingChartData = useMemo(() => {
    const monthlySpendingData = [];
    const currentDate = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = months[date.getMonth()];
      const year = date.getFullYear().toString().slice(-2);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      let totalSpent = 0;
      
      userTransactions.forEach(transaction => {
        if (transaction.type === 'expense') {
          const transactionDate = new Date(transaction.date);
          const transactionMonthKey = `${transactionDate.getFullYear()}-${(transactionDate.getMonth() + 1).toString().padStart(2, '0')}`;
          
          if (transactionMonthKey === monthKey) {
            totalSpent += transaction.amount;
          }
        }
      });
      
      monthlySpendingData.push({
        month: `${monthName} '${year}`,
        totalSpent: totalSpent
      });
    }
    
    return monthlySpendingData;
  }, [userTransactions]);

  const budgetProgressData = useMemo(() => {
    const progressData = [];
    
    userBudgets.forEach(budget => {
      const actualSpending = categoryExpenses[budget.category] || 0;
      const budgetLimit = budget.limit;
      if (budgetLimit > 0 || actualSpending > 0) {
        const percentage = budgetLimit > 0 ? (actualSpending / budgetLimit) * 100 : 0;
        const remaining = Math.max(0, budgetLimit - actualSpending);
        const status = percentage > 100 ? 'over' : percentage > 80 ? 'near' : 'under';
        
        progressData.push({
          category: budget.category,
          budget: budgetLimit,
          spent: actualSpending,
          remaining: remaining,
          percentage: Math.min(percentage, 100),
          status: status,
          statusText: percentage > 100 ? 'Over Budget' : percentage > 80 ? 'Near Limit' : 'Within Budget'
        });
      }
    });
    
    return progressData.sort((a, b) => b.budget - a.budget);
  }, [userBudgets, categoryExpenses]);

  const budgetTotals = useMemo(() => {
    return budgetProgressData.reduce((acc, item) => {
      acc.totalBudget += item.budget;
      acc.totalSpent += item.spent;
      acc.totalRemaining += item.remaining;
      return acc;
    }, { totalBudget: 0, totalSpent: 0, totalRemaining: 0 });
  }, [budgetProgressData]);

  // Calculate number of categories with budgets
  const budgetCategoriesCount = useMemo(() => {
    return userBudgets.filter(budget => budget.limit > 0).length;
  }, [userBudgets]);

  const handleLogout = useCallback(async () => {
    setLogoutLoading(true);
    
    // Clear the welcome flag on logout
    if (user?.uid) {
      const sessionKey = `welcome_shown_${user.uid}`;
      sessionStorage.removeItem(sessionKey);
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
    logout();
    navigate("/login", { replace: true });
    setLogoutLoading(false);
  }, [logout, navigate, user]);

  // UPDATED: Format currency to show Pakistani Rupees (PKR/₨) symbol
  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '₨0';
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount).replace('PKR', '₨');
  };

  const handleEditTransaction = (transaction) => {
    dispatch(setEditingTransaction(transaction));
    dispatch(setShowTransactionForm(true));
  };

  const handleDeleteTransaction = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      dispatch(deleteTransaction(id));
    }
  };

  const handleAddIncome = () => {
    dispatch(setEditingTransaction({ 
      type: 'income',
      description: 'Salary',
      category: 'Income',
      userId: userId
    }));
    dispatch(setShowTransactionForm(true));
  };

  const handleAddExpense = () => {
    dispatch(setEditingTransaction({ 
      type: 'expense',
      category: categories[0],
      userId: userId
    }));
    dispatch(setShowTransactionForm(true));
  };

  const handleExportCSV = () => {
    if (userTransactions.length === 0) {
      toast.warning('📊 No transactions to export', {
        position: "top-left",
        autoClose: 3000,
      });
      return;
    }
    
    const headers = ['Date', 'Category', 'Description', 'Amount', 'Type'];
    const csvContent = [
      headers.join(','),
      ...userTransactions.map(t => [
        t.date,
        t.category,
        `"${t.description.replace(/"/g, '""')}"`,
        t.amount,
        t.type
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success(`📊 Exported ${userTransactions.length} transactions successfully!`, {
      position: "top-left",
      autoClose: 3000,
    });
  };

  const handleImportCSV = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImportLoading(true);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        const requiredHeaders = ['date', 'category', 'description', 'amount', 'type'];
        const isValidFormat = requiredHeaders.every(header => 
          headers.some(h => h.toLowerCase() === header.toLowerCase())
        );
        
        if (!isValidFormat) {
          toast.error('❌ Invalid CSV format. Please use Date, Category, Description, Amount, Type columns.', {
            position: "top-left",
            autoClose: 4000,
          });
          setImportLoading(false);
          return;
        }
        
        const importedTransactions = [];
        for (let i = 1; i < lines.length; i++) {
          if (lines[i].trim() === '') continue;
          
          const values = lines[i].split(',').map(v => v.trim().replace(/^"(.*)"$/, '$1'));
          
          if (values.length >= 5) {
            const transaction = {
              id: Date.now() + i,
              date: values[0],
              category: values[1],
              description: values[2],
              amount: parseFloat(values[3]),
              type: values[4].toLowerCase(),
              userId: userId
            };
            
            if (transaction.date && transaction.category && transaction.description && 
                !isNaN(transaction.amount) && transaction.amount > 0 && 
                (transaction.type === 'income' || transaction.type === 'expense')) {
              importedTransactions.push(transaction);
            }
          }
        }
        
        if (importedTransactions.length > 0) {
          importedTransactions.forEach(transaction => {
            dispatch(addTransaction(transaction));
          });
          toast.success(`✅ Successfully imported ${importedTransactions.length} transactions!`, {
            position: "top-left",
            autoClose: 4000,
          });
        } else {
          toast.warning('⚠️ No valid transactions found in the CSV file.', {
            position: "top-left",
            autoClose: 3000,
          });
        }
        
      } catch (error) {
        console.error('Error importing CSV:', error);
        toast.error('❌ Error importing CSV file. Please check the format.', {
          position: "top-left",
          autoClose: 4000,
        });
      } finally {
        setImportLoading(false);
        event.target.value = '';
      }
    };
    
    reader.onerror = () => {
      setImportLoading(false);
      toast.error('❌ Error reading file.', {
        position: "top-left",
        autoClose: 3000,
      });
      event.target.value = '';
    };
    
    reader.readAsText(file);
  };

  const handleSetBudget = () => {
    if (budgetCategory && budgetLimit && !isNaN(budgetLimit) && parseFloat(budgetLimit) > 0) {
      // Create budget data
      const budgetData = {
        category: budgetCategory,
        limit: parseFloat(budgetLimit),
        userId: userId
      };
      
      // Dispatch the action - the toast will be shown in the financeSlice
      dispatch(updateBudget(budgetData));
      
      // Reset form
      setBudgetCategory('');
      setBudgetLimit('');
      setShowBudgetForm(false);
    } else {
      toast.error('❌ Please fill in all fields with valid values', {
        position: "top-left",
        autoClose: 3000,
      });
    }
  };

  const handleDownloadTemplate = () => {
    const templateHeaders = ['Date', 'Category', 'Description', 'Amount', 'Type'];
    const exampleData = [
      ['2023-10-15', 'Food', 'Lunch at restaurant', '500', 'expense'],
      ['2023-10-16', 'Income', 'Monthly Salary', '50000', 'income'],
      ['2023-10-17', 'Transport', 'Fuel for car', '2000', 'expense'],
      ['2023-10-18', 'Entertainment', 'Movie tickets', '800', 'expense']
    ];
    
    const csvContent = [
      templateHeaders.join(','),
      ...exampleData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('📋 Template downloaded successfully!', {
      position: "top-left",
      autoClose: 3000,
    });
  };

  const handleSortByDate = () => {
    if (sortBy === 'date') {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy('date');
      setSortOrder('desc');
    }
  };

  const handleSortByAmount = () => {
    if (sortBy === 'amount') {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy('amount');
      setSortOrder('desc');
    }
  };

  const categoryColors = {
    'Food': '#fbbf24',
    'Transport': '#ef4444', 
    'Entertainment': '#10b981',
    'Shopping': '#8b5cf6',
    'Bills': '#3b82f6',
    'Others': '#ec4899',
    'Income': '#22c55e'
  };

  const pieColors = ['#fbbf24', '#ef4444', '#10b981', '#8b5cf6', '#3b82f6', '#ec4899', '#22c55e'];

  const CustomLineTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-2 sm:p-3 rounded-lg border shadow-lg text-xs sm:text-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <p className={`font-semibold mb-1 sm:mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="flex items-center gap-1 sm:gap-2" style={{ color: entry.color }}>
              <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className="font-medium">{entry.name}:</span>
              <span>{formatCurrency(entry.value)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomBudgetTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className={`p-2 sm:p-3 rounded-lg border shadow-lg text-xs sm:text-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <p className={`font-semibold mb-1 sm:mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{label}</p>
          <p className="flex items-center gap-1 sm:gap-2 text-purple-600 dark:text-purple-400">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-purple-500"></div>
            <span className="font-medium">Budget Limit:</span>
            <span>{formatCurrency(data.budget)}</span>
          </p>
          <p className="flex items-center gap-1 sm:gap-2 text-pink-600 dark:text-pink-400">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-pink-500"></div>
            <span className="font-medium">Actual Spending:</span>
            <span>{formatCurrency(data.actual)}</span>
          </p>
          <p className="flex items-center gap-1 sm:gap-2 text-green-600 dark:text-green-400">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500"></div>
            <span className="font-medium">Remaining:</span>
            <span>{formatCurrency(data.remaining)}</span>
          </p>
          <p className={`mt-1 sm:mt-2 font-medium ${parseFloat(data.percentage) > 100 ? 'text-red-600 dark:text-red-400' : parseFloat(data.percentage) > 80 ? 'text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'}`}>
            {data.percentage}% of budget used
          </p>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {parseFloat(data.percentage) > 100 ? 'Over Budget!' : 
             parseFloat(data.percentage) > 80 ? 'Near Budget Limit' : 'Within Budget'}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomSpendingTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-2 sm:p-3 rounded-lg border shadow-lg text-xs sm:text-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <p className={`font-semibold mb-1 sm:mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{label}</p>
          <p className="flex items-center gap-1 sm:gap-2 text-blue-600 dark:text-blue-400">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-blue-500"></div>
            <span className="font-medium">Total Spending:</span>
            <span>{formatCurrency(payload[0].value)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-0 md:bg-gradient-to-br md:from-blue-600 md:via-purple-600 md:to-blue-800 md:p-4 md:p-6">
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleImportCSV}
        className="hidden"
        id="csv-import-input"
      />

      {isMobile && (
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="fixed top-4 left-4 z-50 w-10 h-10 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 shadow rounded-lg flex items-center justify-center transition-colors"
        >
          {mobileMenuOpen ? <X size={20} className="text-gray-800 dark:text-white" /> : <Menu size={20} className="text-gray-800 dark:text-white" />}
        </button>
      )}

      {isMobile && mobileMenuOpen && (
        <div className="fixed inset-0 bg-white dark:bg-gray-900 z-40 p-4 sm:p-6">
          <div className="pt-16">
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center font-bold text-white text-lg sm:text-xl">
                {user?.displayName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'G'}
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Welcome</p>
                <p className="font-medium text-base sm:text-lg text-gray-900 dark:text-white">
                  {user?.displayName || user?.email || 'Guest User'}
                </p>
              </div>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              <button 
                onClick={() => document.getElementById('csv-import-input').click()}
                className={`w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base ${importLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={importLoading}
              >
                {importLoading ? (
                  <>
                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload size={16} className="sm:w-5 sm:h-5" />
                    Import CSV
                  </>
                )}
              </button>

              <button 
                onClick={handleDownloadTemplate}
                className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
              >
                <FileText size={16} className="sm:w-5 sm:h-5" />
                Download Template
              </button>
              
              {hasData && (
                <button 
                  onClick={handleExportCSV}
                  className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
                >
                  <Download size={16} className="sm:w-5 sm:h-5" />
                  Export CSV
                </button>
              )}
              
              <button 
                onClick={toggleTheme}
                className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base"
              >
                {isDark ? <Sun size={16} className="sm:w-5 sm:h-5" /> : <Moon size={16} className="sm:w-5 sm:h-5" />}
                {isDark ? "Light Mode" : "Dark Mode"}
              </button>
              
              <button 
                onClick={handleLogout}
                className={`w-full bg-red-600 hover:bg-red-700 text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm sm:text-base ${logoutLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={logoutLoading}
              >
                <LogOut size={16} className="sm:w-5 sm:h-5" />
                {logoutLoading ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`bg-white dark:bg-gray-900 ${isMobile ? 'w-full min-h-screen overflow-x-hidden' : 'rounded-2xl shadow-2xl max-w-7xl mx-auto overflow-hidden'}`}>
        <div className={`text-gray-900 dark:text-white ${isMobile ? 'p-3 sm:p-4' : 'p-4 sm:p-6 max-h-[80vh] overflow-y-auto'}`}>
          <div className={`flex justify-between items-center ${isMobile ? 'mb-4 sm:mb-6 pl-12' : 'mb-6 sm:mb-8'}`}>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center text-lg sm:text-xl">
                💳
              </div>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold">Personal Finance Dashboard</h1>
            </div>
            
            {!isMobile && (
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1 sm:gap-2 mr-1 sm:mr-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-600 flex items-center justify-center font-bold text-white text-xs sm:text-sm">
                    {user?.displayName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'G'}
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="text-xs text-gray-400 dark:text-gray-300">Welcome</p>
                    <p className="text-sm font-medium max-w-[120px] sm:max-w-[150px] truncate">
                      {user?.displayName || user?.email?.split('@')[0] || 'Guest User'}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-1 sm:gap-2">
                  <button 
                    onClick={toggleTheme}
                    className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
                    title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  >
                    {isDark ? <Sun size={16} className="sm:w-5 sm:h-5 text-yellow-300" /> : <Moon size={16} className="sm:w-5 sm:h-5 text-gray-700" />}
                  </button>
                  
                  <button 
                    onClick={handleLogout}
                    className={`w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 bg-red-600 hover:bg-red-700 rounded-lg flex items-center justify-center transition-colors ${logoutLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Logout"
                    disabled={logoutLoading}
                  >
                    {logoutLoading ? (
                      <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <LogOut size={16} className="sm:w-5 sm:h-5" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
            {/* Total Balance Block - Blue outline */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 border-l-4 border-blue-500">
              <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-1 sm:mb-2">Total Balance</div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center justify-between">
                {formatCurrency(balance)}
                <span className={`text-xs sm:text-sm font-medium flex items-center gap-0.5 sm:gap-1 ${balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {balance >= 0 ? <TrendingUp size={12} className="sm:w-4 sm:h-4" /> : <TrendingDown size={12} className="sm:w-4 sm:h-4" />} {percentageChange}%
                </span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm mt-1 sm:mt-2">
                <span className="text-green-600 dark:text-green-400">Income: {formatCurrency(totalIncome)}</span>
                <span className="text-red-600 dark:text-red-400">Expense: {formatCurrency(totalExpense)}</span>
              </div>
            </div>

            {/* Add Income Block - Green outline */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center border-l-4 border-green-500">
              <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-1 sm:mb-2">Total Income</div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-green-600 dark:text-green-400 mb-2 sm:mb-4">
                {formatCurrency(totalIncome)}
              </div>
              <button 
                onClick={handleAddIncome}
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-green-600/20 hover:bg-green-600/30 dark:bg-green-600/20 dark:hover:bg-green-600/30 rounded-full flex items-center justify-center transition-colors group border-2 border-green-500 dark:border-green-400"
                title="Add Income"
              >
                <Plus size={20} className="sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-green-600 dark:text-green-400 group-hover:text-green-700 dark:group-hover:text-green-300" />
              </button>
            </div>

            {/* Add Expense Block - Red outline */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center border-l-4 border-red-500">
              <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-1 sm:mb-2">Total Expense</div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-red-600 dark:text-red-400 mb-2 sm:mb-4">
                {formatCurrency(totalExpense)}
              </div>
              <button 
                onClick={handleAddExpense}
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-red-600/20 hover:bg-red-600/30 dark:bg-red-600/20 dark:hover:bg-red-600/30 rounded-full flex items-center justify-center transition-colors group border-2 border-red-500 dark:border-red-400"
                title="Add Expense"
              >
                <Plus size={20} className="sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-red-600 dark:text-red-400 group-hover:text-red-700 dark:group-hover:text-red-300" />
              </button>
            </div>

            {/* Budget Manager Block - Purple outline */}
            <div 
              className="bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center cursor-pointer transition-colors border-l-4 border-purple-500"
              onClick={() => setShowBudgetForm(true)}
            >
              <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-1 sm:mb-2">Budget Manager</div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2 sm:mb-4">
                {budgetCategoriesCount} Categories
              </div>
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-blue-600/20 hover:bg-blue-600/30 dark:bg-blue-600/20 dark:hover:bg-blue-600/30 rounded-full flex items-center justify-center transition-colors group border-2 border-blue-500 dark:border-blue-400">
                <Target size={20} className="sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300" />
              </div>
            </div>
          </div>

          {/* SPENDING CHART SECTION */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2 sm:gap-0">
              <div>
                <div className="text-base sm:text-lg font-semibold flex items-center gap-1 sm:gap-2">
                  <BarChart2 size={16} className="sm:w-5 sm:h-5" />
                  Total Spending Overview
                </div>
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Last 6 months spending analysis</div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-lg sm:text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {formatCurrency(totalExpense)}
                </div>
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">
                  Total Expense
                </div>
              </div>
            </div>
            
            <div className="h-48 sm:h-56 md:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={spendingChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#374151" : "#e5e7eb"} />
                  <XAxis 
                    dataKey="month" 
                    stroke={isDark ? "#9CA3AF" : "#6b7280"}
                    tick={{ fontSize: isMobile ? 10 : 12 }}
                  />
                  <YAxis 
                    stroke={isDark ? "#9CA3AF" : "#6b7280"}
                    tickFormatter={(value) => value > 0 ? `${formatCurrency(value)}` : `${formatCurrency(0)}`}
                    tick={{ fontSize: isMobile ? 10 : 12 }}
                  />
                  <Tooltip content={<CustomSpendingTooltip />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="totalSpent" 
                    name="Total Spending"
                    stroke="#3b82f6" 
                    strokeWidth={isMobile ? 2 : 3}
                    dot={{ r: isMobile ? 3 : 5 }}
                    activeDot={{ r: isMobile ? 4 : 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-4 sm:mt-6 grid grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              <div className="p-2 sm:p-3 rounded-lg bg-white dark:bg-gray-700/50">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Highest Month</div>
                <div className="font-semibold text-sm">
                  {spendingChartData.length > 0 
                    ? spendingChartData.reduce((max, month) => 
                        month.totalSpent > max.totalSpent ? month : max
                      ).month
                    : 'N/A'}
                </div>
                <div className="text-blue-600 dark:text-blue-400 text-xs sm:text-sm">
                  {spendingChartData.length > 0 
                    ? formatCurrency(spendingChartData.reduce((max, month) => 
                        month.totalSpent > max.totalSpent ? month : max
                      ).totalSpent)
                    : `${formatCurrency(0)}`}
                </div>
              </div>
              
              <div className="p-2 sm:p-3 rounded-lg bg-white dark:bg-gray-700/50">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Lowest Month</div>
                <div className="font-semibold text-sm">
                  {spendingChartData.length > 0 
                    ? spendingChartData.reduce((min, month) => 
                        month.totalSpent < min.totalSpent ? month : min
                      ).month
                    : 'N/A'}
                </div>
                <div className="text-green-600 dark:text-green-400 text-xs sm:text-sm">
                  {spendingChartData.length > 0 
                    ? formatCurrency(spendingChartData.reduce((min, month) => 
                        month.totalSpent < min.totalSpent ? month : min
                      ).totalSpent)
                    : `${formatCurrency(0)}`}
                </div>
              </div>
              
              <div className="p-2 sm:p-3 rounded-lg bg-white dark:bg-gray-700/50">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Avg Monthly</div>
                <div className="font-semibold text-sm">Spending</div>
                <div className="text-yellow-600 dark:text-yellow-400 text-xs sm:text-sm">
                  {spendingChartData.length > 0 
                    ? formatCurrency(spendingChartData.reduce((sum, month) => sum + month.totalSpent, 0) / spendingChartData.length)
                    : `${formatCurrency(0)}`}
                </div>
              </div>
            </div>
          </div>

          {/* BUDGET PROGRESS SECTION */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2 sm:gap-0">
              <div>
                <div className="text-base sm:text-lg font-semibold flex items-center gap-1 sm:gap-2">
                  <Target size={16} className="sm:w-5 sm:h-5" />
                  Budget Progress by Category
                </div>
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Budget vs Actual Spending</div>
              </div>
              
              <div className="text-left sm:text-right">
                <div className="flex gap-2 sm:gap-3 md:gap-4">
                  <div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Budget</div>
                    <div className="text-base sm:text-lg font-semibold text-purple-600 dark:text-purple-400">
                      {formatCurrency(budgetTotals.totalBudget)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Spent</div>
                    <div className="text-base sm:text-lg font-semibold text-blue-600 dark:text-blue-400">
                      {formatCurrency(budgetTotals.totalSpent)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Remaining</div>
                    <div className="text-base sm:text-lg font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(budgetTotals.totalRemaining)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Category</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Budget</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Spent</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Remaining</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Progress</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {budgetProgressData.some(item => item.budget > 0 || item.spent > 0) ? (
                    budgetProgressData
                      .filter(item => item.budget > 0 || item.spent > 0)
                      .map((item, index) => (
                        <tr 
                          key={item.category} 
                          className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                        >
                          <td className="py-3 sm:py-4 px-2 sm:px-4 font-medium text-xs sm:text-sm">{item.category}</td>
                          <td className="py-3 sm:py-4 px-2 sm:px-4 text-purple-600 dark:text-purple-500 text-xs sm:text-sm">{formatCurrency(item.budget)}</td>
                          <td className="py-3 sm:py-4 px-2 sm:px-4 text-blue-600 dark:text-blue-500 text-xs sm:text-sm">{formatCurrency(item.spent)}</td>
                          <td className="py-3 sm:py-4 px-2 sm:px-4 text-green-600 dark:text-green-500 text-xs sm:text-sm">{formatCurrency(item.remaining)}</td>
                          <td className="py-3 sm:py-4 px-2 sm:px-4">
                            <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
                              <div className="w-full rounded-full h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700">
                                <div 
                                  className="h-full rounded-full"
                                  style={{ 
                                    width: `${item.percentage}%`,
                                    backgroundColor: 
                                      item.status === 'over' 
                                        ? '#ef4444' 
                                        : item.status === 'near'
                                        ? '#f59e0b'
                                        : '#10b981'
                                  }}
                                ></div>
                              </div>
                              <span className="text-xs sm:text-sm whitespace-nowrap">{item.percentage.toFixed(1)}%</span>
                            </div>
                          </td>
                          <td className="py-3 sm:py-4 px-2 sm:px-4">
                            <span 
                              className={`px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 rounded-full text-xs font-medium flex items-center gap-0.5 sm:gap-1 ${
                                item.status === 'over' 
                                  ? 'bg-red-500/20 text-red-600 dark:text-red-400' 
                                  : item.status === 'near'
                                  ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                                  : 'bg-green-500/20 text-green-600 dark:text-green-400'
                              }`}
                            >
                              {item.status === 'over' ? (
                                <TrendingUpIcon size={10} className="sm:w-3 sm:h-3" />
                              ) : item.status === 'near' ? (
                                <TrendingUpIcon size={10} className="sm:w-3 sm:h-3" />
                              ) : (
                                <TrendingDownIcon size={10} className="sm:w-3 sm:h-3" />
                              )}
                              <span className="hidden xs:inline">{item.statusText}</span>
                            </span>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-6 sm:py-8 text-center text-gray-500 dark:text-gray-400">
                        <div className="flex flex-col items-center justify-center">
                          <Target size={32} className="sm:w-12 sm:h-12 mb-2 sm:mb-4 text-gray-300 dark:text-gray-600" />
                          <div className="text-base sm:text-lg mb-1 sm:mb-2">No budgets set yet</div>
                          <div className="text-xs sm:text-sm mb-3 sm:mb-4">Set your first budget to track spending progress</div>
                          <button 
                            onClick={() => setShowBudgetForm(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                          >
                            <Target size={14} className="sm:w-4 sm:h-4" />
                            Set Your First Budget
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                  
                  {budgetProgressData.length > 0 && (
                    <tr className="font-bold bg-gray-100 dark:bg-gray-700/50">
                      <td className="py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm">Total</td>
                      <td className="py-3 sm:py-4 px-2 sm:px-4 text-purple-600 dark:text-purple-500 text-xs sm:text-sm">{formatCurrency(budgetTotals.totalBudget)}</td>
                      <td className="py-3 sm:py-4 px-2 sm:px-4 text-blue-600 dark:text-blue-500 text-xs sm:text-sm">{formatCurrency(budgetTotals.totalSpent)}</td>
                      <td className="py-3 sm:py-4 px-2 sm:px-4 text-green-600 dark:text-green-500 text-xs sm:text-sm">{formatCurrency(budgetTotals.totalRemaining)}</td>
                      <td className="py-3 sm:py-4 px-2 sm:px-4">
                        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
                          <div className="w-full rounded-full h-1.5 sm:h-2 bg-gray-200 dark:bg-gray-700">
                            <div 
                              className="h-full rounded-full bg-gray-500"
                              style={{ 
                                width: `${budgetTotals.totalBudget > 0 ? (budgetTotals.totalSpent / budgetTotals.totalBudget) * 100 : 0}%`
                              }}
                            ></div>
                          </div>
                          <span className="text-xs sm:text-sm whitespace-nowrap">
                            {budgetTotals.totalBudget > 0 ? ((budgetTotals.totalSpent / budgetTotals.totalBudget) * 100).toFixed(1) : 0}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 sm:py-4 px-2 sm:px-4">
                        <span className={`px-1.5 sm:px-2 md:px-3 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                          budgetTotals.totalSpent > budgetTotals.totalBudget 
                            ? 'bg-red-500/20 text-red-600 dark:text-red-400' 
                            : budgetTotals.totalSpent > budgetTotals.totalBudget * 0.8
                            ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                            : 'bg-green-500/20 text-green-600 dark:text-green-400'
                        }`}>
                          {budgetTotals.totalSpent > budgetTotals.totalBudget ? 'Over Budget' : budgetTotals.totalSpent > budgetTotals.totalBudget * 0.8 ? 'Near Limit' : 'Within Budget'}
                        </span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Original Chart Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
            {/* Monthly Spending Trends Chart */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div>
                  <div className="text-base sm:text-lg font-semibold">Monthly Spending Trends</div>
                  <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Last 6 months</div>
                </div>
              </div>
              <div className="h-48 sm:h-56 md:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#374151" : "#e5e7eb"} />
                    <XAxis 
                      dataKey="month" 
                      stroke={isDark ? "#9CA3AF" : "#6b7280"}
                      tick={{ fontSize: isMobile ? 10 : 12 }}
                    />
                    <YAxis 
                      stroke={isDark ? "#9CA3AF" : "#6b7280"}
                      tickFormatter={(value) => value > 0 ? `${formatCurrency(value)}` : `${formatCurrency(0)}`}
                      tick={{ fontSize: isMobile ? 10 : 12 }}
                    />
                    <Tooltip content={<CustomLineTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="Food" 
                      stroke={categoryColors['Food']} 
                      strokeWidth={isMobile ? 1.5 : 2}
                      name="Food"
                      dot={{ r: isMobile ? 3 : 4 }}
                      activeDot={{ r: isMobile ? 4 : 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Transport" 
                      stroke={categoryColors['Transport']} 
                      strokeWidth={isMobile ? 1.5 : 2}
                      name="Transport"
                      dot={{ r: isMobile ? 3 : 4 }}
                      activeDot={{ r: isMobile ? 4 : 6 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="Entertainment" 
                      stroke={categoryColors['Entertainment']} 
                      strokeWidth={isMobile ? 1.5 : 2}
                      name="Entertainment"
                      dot={{ r: isMobile ? 3 : 4 }}
                      activeDot={{ r: isMobile ? 4 : 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-2 sm:gap-3 md:gap-4 mt-3 sm:mt-4 flex-wrap">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 bg-yellow-500 rounded"></div>
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Food</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 bg-red-500 rounded"></div>
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Transport</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded"></div>
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Entertainment</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown Chart */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div className="text-base sm:text-lg font-semibold">Category Breakdown</div>
              </div>
              <div className="h-48 sm:h-56 md:h-64">
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage, value }) => `${name}: ${formatCurrency(value)} (${percentage}%)`}
                        outerRadius={isMobile ? 60 : 80}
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
                          backgroundColor: isDark ? '#1F2937' : '#ffffff', 
                          borderColor: isDark ? '#4B5563' : '#e5e7eb',
                          borderRadius: '8px',
                          color: isDark ? '#ffffff' : '#000000',
                          fontSize: isMobile ? '12px' : '14px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <div className="text-base sm:text-lg mb-1 sm:mb-2">No expense data yet</div>
                      <div className="text-xs sm:text-sm">Add expense transactions to see breakdown</div>
                    </div>
                  </div>
                )}
              </div>
              {categoryData.length > 0 && (
                <div className="flex flex-col gap-1 sm:gap-2 mt-3 sm:mt-4">
                  {categoryData.slice(0, 3).map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <div 
                          className="w-3 h-3 sm:w-4 sm:h-4 rounded" 
                          style={{ backgroundColor: categoryColors[item.name] || pieColors[index % pieColors.length] }}
                        ></div>
                        <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">{item.name}</span>
                      </div>
                      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">{formatCurrency(item.value)} ({item.percentage}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Budget vs Actual Chart */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div className="text-base sm:text-lg font-semibold">Budget vs Actual Spending</div>
                <button 
                  onClick={() => setShowBudgetForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm flex items-center gap-0.5 sm:gap-1 transition-colors"
                >
                  <Target size={12} className="sm:w-3 sm:h-3" />
                  Set Budget
                </button>
              </div>
              
              <div className="h-48 sm:h-56 md:h-64">
                {hasActiveBudgets ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetVsActualData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#374151" : "#e5e7eb"} />
                      <XAxis 
                        dataKey="name" 
                        stroke={isDark ? "#9CA3AF" : "#6b7280"}
                        tick={{ fontSize: isMobile ? 10 : 12 }}
                      />
                      <YAxis 
                        stroke={isDark ? "#9CA3AF" : "#6b7280"}
                        tickFormatter={(value) => `${formatCurrency(value)}`}
                        tick={{ fontSize: isMobile ? 10 : 12 }}
                      />
                      <Tooltip content={<CustomBudgetTooltip />} />
                      <Legend />
                      <Bar 
                        dataKey="budget" 
                        fill="#8b5cf6"
                        name="Budget Limit" 
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        dataKey="actual" 
                        fill="#ec4899"
                        name="Actual Spending" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <Target size={32} className="sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-4 text-gray-300 dark:text-gray-600" />
                      <div className="text-base sm:text-lg mb-1 sm:mb-2">No budgets set yet</div>
                      <div className="text-xs sm:text-sm mb-3 sm:mb-4">Set your first budget to track spending</div>
                      <button 
                        onClick={() => setShowBudgetForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors mx-auto text-xs sm:text-sm"
                      >
                        <Target size={14} className="sm:w-4 sm:h-4" />
                        Set Your First Budget
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {hasActiveBudgets && (
                <div className="flex gap-2 sm:gap-3 md:gap-4 mt-3 sm:mt-4">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-3 h-3 sm:w-4 sm:h-4 bg-purple-500 rounded"></div>
                    <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Budget Limit</span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-3 h-3 sm:w-4 sm:h-4 bg-pink-500 rounded"></div>
                    <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Actual Spending</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* IMPORT/EXPORT SECTION */}
          {hasData && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
              <div className="flex flex-col md:flex-row justify-between items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
                <div>
                  <div className="text-base sm:text-lg font-semibold">Data Management</div>
                  <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Import or export your transaction data</div>
                </div>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  <button 
                    onClick={() => document.getElementById('csv-import-input').click()}
                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                    disabled={importLoading}
                  >
                    {importLoading ? (
                      <>
                        <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        Importing...
                      </>
                    ) : (
                      <>
                        <Upload size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                        Import CSV
                      </>
                    )}
                  </button>
                  
                  <button 
                    onClick={handleExportCSV}
                    className="bg-green-600 hover:bg-green-700 text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                  >
                    <Download size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                    Export CSV
                  </button>
                </div>
              </div>
              
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-1 sm:mb-2">Need a template for importing?</p>
                <button 
                  onClick={handleDownloadTemplate}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                >
                  <FileText size={14} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
                  Download CSV Template
                </button>
              </div>
            </div>
          )}

          {/* Expense Tracker Table */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
              <div className="text-base sm:text-lg font-semibold">Recent Transactions</div>
            </div>

            {/* Search Bar */}
            <div className="bg-gray-100 dark:bg-gray-700/50 rounded-lg px-3 sm:px-4 py-2 sm:py-3 mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
              <Search size={16} className="sm:w-5 sm:h-5 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-800 dark:text-gray-300 placeholder-gray-500 dark:placeholder-gray-400 text-sm sm:text-base"
              />
            </div>

            {/* Filter and Sort Controls */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 sm:mb-6 gap-3 sm:gap-4">
              <div className="flex flex-wrap gap-2 sm:gap-3 w-full md:w-auto">
                {/* Type Filter */}
                <div className="relative">
                  <select 
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg appearance-none pr-6 sm:pr-8 transition-colors cursor-pointer text-xs sm:text-sm"
                  >
                    <option value="All Types">All Types</option>
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                  <ArrowUpDown size={12} className="sm:w-4 sm:h-4 absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 pointer-events-none" />
                </div>

                {/* Sort by Date Button */}
                <button 
                  onClick={handleSortByDate}
                  className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                >
                  <Calendar size={12} className="sm:w-4 sm:h-4" />
                  Sort by Date
                  {sortBy === 'date' && (
                    <span className="text-xs">
                      {sortOrder === 'desc' ? '↓' : '↑'}
                    </span>
                  )}
                </button>

                {/* Sort by Amount Button */}
                <button 
                  onClick={handleSortByAmount}
                  className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                >
                  <DollarSign size={12} className="sm:w-4 sm:h-4" />
                  Sort by Amount
                  {sortBy === 'amount' && (
                    <span className="text-xs">
                      {sortOrder === 'desc' ? '↓' : '↑'}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700">
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Category</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Description</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 text-right">Amount</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map(transaction => (
                      <tr key={transaction.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors">
                        <td className="py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                          {new Date(transaction.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4">
                          <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs ${transaction.type === 'income' ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                            {transaction.category}
                          </span>
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 truncate max-w-[120px] sm:max-w-none" title={transaction.description}>
                          {transaction.description}
                        </td>
                        <td className={`py-3 sm:py-4 px-2 sm:px-4 text-right font-medium text-xs sm:text-sm ${transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4">
                          <div className="flex justify-end gap-1 sm:gap-2">
                            <button 
                              onClick={() => handleEditTransaction(transaction)}
                              className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                            >
                              <Edit2 size={12} className="sm:w-4 sm:h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteTransaction(transaction.id)}
                              className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                            >
                              <Trash2 size={12} className="sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-6 sm:py-8 text-center text-gray-500 dark:text-gray-400">
                        {userTransactions.length === 0 ? (
                          <div>
                            <div className="text-base sm:text-lg mb-1 sm:mb-2">No transactions yet</div>
                            <div className="text-xs sm:text-sm">Click "Add Income" or "Add Expense" to get started</div>
                          </div>
                        ) : (
                          <div className="text-base sm:text-lg">No transactions match your search or filters</div>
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

      {/* Budget Form Modal */}
      {showBudgetForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 w-full max-w-md mx-3 sm:mx-0 shadow-2xl">
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Set Budget</h3>
              <button 
                onClick={() => {
                  setShowBudgetForm(false);
                  setBudgetCategory('');
                  setBudgetLimit('');
                }} 
                className="p-0.5 sm:p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              >
                <X size={20} className="text-gray-500 dark:text-gray-300" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm mb-1 sm:mb-2 text-gray-700 dark:text-gray-300">Category</label>
                <select
                  value={budgetCategory}
                  onChange={(e) => setBudgetCategory(e.target.value)}
                  className="w-full bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm mb-1 sm:mb-2 text-gray-700 dark:text-gray-300">Monthly Limit (PKR)</label>
                <input
                  type="number"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  className="w-full bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  min="0"
                  step="100"
                  placeholder="Enter monthly budget limit"
                />
              </div>

              {budgetCategory && (
                <div className="bg-gray-50 dark:bg-gray-900 p-2 sm:p-3 rounded-lg">
                  <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Current Spending for {budgetCategory}:</div>
                  <div className="text-base sm:text-lg font-semibold text-pink-600 dark:text-pink-400">
                    {formatCurrency(categoryExpenses[budgetCategory] || 0)}
                  </div>
                </div>
              )}

              <div className="flex gap-2 sm:gap-3 pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBudgetForm(false);
                    setBudgetCategory('');
                    setBudgetLimit('');
                  }}
                  className="flex-1 py-2 sm:py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg font-semibold text-gray-900 dark:text-white transition-colors text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSetBudget}
                  disabled={!budgetCategory || !budgetLimit || isNaN(budgetLimit) || parseFloat(budgetLimit) <= 0}
                  className="flex-1 py-2 sm:py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  Set Budget
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Form Modal */}
      {showTransactionForm && (
        <TransactionForm 
          transaction={editingTransaction}
          categories={categories}
          isDark={isDark}
          userId={userId}
        />
      )}
    </div>
  );
};

export default Dashboard;