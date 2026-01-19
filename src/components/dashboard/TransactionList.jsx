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
  Legend,
  RadialBarChart,
  RadialBar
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
  IndianRupee,
  Home,
  CreditCard,
  PieChart as PieChartIcon,
  TrendingUp as TrendingUpIcon2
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
  
  // Check if user has any budgets set
  const hasBudgets = useMemo(() => {
    return userBudgets.some(budget => budget.limit > 0);
  }, [userBudgets]);
  
  // Get budget categories
  const budgetCategories = useMemo(() => {
    return userBudgets.filter(b => b.limit > 0).map(b => b.category);
  }, [userBudgets]);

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
      windowWidth: window.innerWidth,
      hasBudgets,
      budgetCategories,
      allTransactions: allTransactions.length,
      allBudgets: allBudgets.length
    });
    
    // Log all transactions with their categories
    console.log('All user transactions:', userTransactions.map(t => ({
      id: t.id,
      description: t.description,
      category: t.category,
      amount: t.amount,
      type: t.type,
      date: t.date
    })));
  }, [isMobile, userTransactions, userBudgets, isDark, hasBudgets, budgetCategories, allTransactions, allBudgets]);
  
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

  // CORRECTED: Budget vs Actual Spending chart - FIXED DATA AGGREGATION
  const budgetVsActualData = useMemo(() => {
    console.log('=== Generating budget vs actual data ===');
    console.log('User budgets:', userBudgets);
    console.log('Category expenses:', categoryExpenses);
    console.log('All categories from budgets:', userBudgets.map(b => b.category));
    console.log('All categories from expenses:', Object.keys(categoryExpenses));
    
    const data = [];
    
    // Get all budgeted categories (where limit > 0)
    const budgetedCategories = userBudgets.filter(budget => budget.limit > 0);
    
    console.log('Budgeted categories to display:', budgetedCategories);
    
    // For each budgeted category
    budgetedCategories.forEach(budget => {
      const categoryName = budget.category;
      const budgetLimit = budget.limit;
      
      // Check ALL expense categories that match this budget category
      const matchingExpenseCategories = Object.keys(categoryExpenses).filter(
        expenseCategory => expenseCategory === categoryName
      );
      
      console.log(`For budget category "${categoryName}":`);
      console.log('  Matching expense categories:', matchingExpenseCategories);
      
      // Sum up all expenses for this category
      let actualSpending = 0;
      matchingExpenseCategories.forEach(expenseCategory => {
        actualSpending += categoryExpenses[expenseCategory] || 0;
      });
      
      console.log(`  Budget: ${budgetLimit}, Actual: ${actualSpending}`);
      
      // Calculate metrics
      const percentage = budgetLimit > 0 ? (actualSpending / budgetLimit) * 100 : 0;
      const remaining = Math.max(0, budgetLimit - actualSpending);
      const status = percentage > 100 ? 'over' : percentage > 80 ? 'near' : 'under';
      
      // Create data object for this category
      const categoryData = {
        name: categoryName,
        budget: budgetLimit,
        actual: actualSpending,
        remaining: remaining,
        percentage: percentage.toFixed(1),
        status: status,
        hasBudget: true,
        hasExpenses: actualSpending > 0
      };
      
      console.log(`  Created data:`, categoryData);
      data.push(categoryData);
    });
    
    console.log('Final chart data:', data);
    console.log('=== End budget vs actual data ===');
    
    // Sort alphabetically for consistent display
    return data.sort((a, b) => a.name.localeCompare(b.name));
  }, [userBudgets, categoryExpenses]);

  // Check if there are any budgeted categories
  const hasBudgetOrExpenseData = useMemo(() => {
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

  // FIXED: Budget Progress - Only show categories with budgets
  const budgetProgressData = useMemo(() => {
    const progressData = [];
    
    // Get all budgeted categories
    const budgetedCategories = userBudgets.filter(budget => budget.limit > 0);
    
    budgetedCategories.forEach(budget => {
      const categoryName = budget.category;
      const budgetLimit = budget.limit;
      const actualSpending = categoryExpenses[categoryName] || 0;
      
      const percentage = budgetLimit > 0 ? (actualSpending / budgetLimit) * 100 : 0;
      const remaining = Math.max(0, budgetLimit - actualSpending);
      const status = percentage > 100 ? 'over' : percentage > 80 ? 'near' : 'under';
      
      progressData.push({
        category: categoryName,
        budget: budgetLimit,
        spent: actualSpending,
        remaining: remaining,
        percentage: Math.min(percentage, 100),
        status: status,
        statusText: percentage > 100 ? 'Over Budget' : percentage > 80 ? 'Near Limit' : 'Within Budget',
        hasBudget: true
      });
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
      description: '',
      userId: userId
    }));
    dispatch(setShowTransactionForm(true));
  };

  const handleAddExpense = () => {
    // Check if budgets are set
    if (!hasBudgets || budgetCategories.length === 0) {
      toast.error('❌ Please set budgets first before adding expenses!', {
        position: "top-left",
        autoClose: 4000,
      });
      setShowBudgetForm(true);
      return;
    }
    
    // Get the first budget category
    const firstBudgetCategory = budgetCategories[0] || categories[0] || 'Other';
    
    dispatch(setEditingTransaction({ 
      type: 'expense',
      description: '',
      category: firstBudgetCategory,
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

    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.csv')) {
      toast.error('❌ Please select a CSV file only!', {
        position: "top-left",
        autoClose: 4000,
      });
      event.target.value = '';
      return;
    }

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

  // FIXED: CustomBudgetTooltip to handle categories with budgets only
  const CustomBudgetTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const hasBudget = data.budget > 0;
      const hasSpending = data.actual > 0;
      
      return (
        <div className={`p-2 sm:p-3 rounded-lg border shadow-lg text-xs sm:text-sm ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <p className={`font-semibold mb-1 sm:mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{label}</p>
          
          {hasBudget ? (
            <>
              <p className="flex items-center gap-1 sm:gap-2">
                <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full" style={{ backgroundColor: '#3b82f6' }}></div>
                <span className="font-medium">Budget Limit:</span>
                <span>{formatCurrency(data.budget)}</span>
              </p>
              <p className="flex items-center gap-1 sm:gap-2">
                <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full" style={{ backgroundColor: '#ec4899' }}></div>
                <span className="font-medium">Actual Spending:</span>
                <span>{formatCurrency(data.actual)}</span>
              </p>
              <p className="flex items-center gap-1 sm:gap-2">
                <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500"></div>
                <span className="font-medium">Remaining:</span>
                <span>{formatCurrency(data.remaining)}</span>
              </p>
              {data.budget > 0 && (
                <p className="flex items-center gap-1 sm:gap-2 mt-1">
                  <span className="font-medium">Usage:</span>
                  <span className={data.status === 'over' ? 'text-red-500' : data.status === 'near' ? 'text-yellow-500' : 'text-green-500'}>
                    {data.percentage}%
                  </span>
                </p>
              )}
            </>
          ) : (
            <p className="text-yellow-600 dark:text-yellow-400 font-medium">
              No budget set for this category
            </p>
          )}
          
          {!hasSpending && hasBudget && (
            <p className="text-blue-600 dark:text-blue-400 mt-1">
              No expenses recorded yet
            </p>
          )}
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
          <p className="flex items-center gap-1 sm:gap-2">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-blue-500"></div>
            <span className="font-medium">Total Spending:</span>
            <span>{formatCurrency(payload[0].value)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Prepare data for radial chart
  const radialChartData = useMemo(() => {
    return categoryData.map((item, index) => ({
      name: item.name,
      value: item.value,
      fill: categoryColors[item.name] || pieColors[index % pieColors.length]
    }));
  }, [categoryData]);

  // Add debug useEffect to log chart data
  useEffect(() => {
    console.log('=== CHART DATA DEBUG ===');
    console.log('budgetVsActualData:', budgetVsActualData);
    console.log('hasBudgets:', hasBudgets);
    console.log('budgetCategoriesCount:', budgetCategoriesCount);
    console.log('userBudgets:', userBudgets);
    console.log('categoryExpenses:', categoryExpenses);
    console.log('=== END DEBUG ===');
  }, [budgetVsActualData, hasBudgets, budgetCategoriesCount, userBudgets, categoryExpenses]);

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
        {/* NAVBAR */}
        <div className={`text-gray-900 dark:text-white ${isMobile ? 'p-3 sm:p-4' : 'p-4 sm:p-6'}`}>
          <div className={`flex justify-between items-center ${isMobile ? 'mb-6 sm:mb-8 pl-12' : 'mb-6 sm:mb-8'}`}>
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

          {/* ROW 1: Financial Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {/* Current Balance */}
            <div className={`bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 border-2 border-blue-500`}>
              <div className="mb-2">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Current Balance</div>
              </div>
              <div className={`text-xl sm:text-2xl md:text-3xl font-bold flex items-center justify-between mb-1 ${balance < 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
                {formatCurrency(balance)}
                <span className={`text-xs sm:text-sm font-medium flex items-center gap-0.5 sm:gap-1 ${balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {percentageChange}%
                </span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm mt-2">
                <span className="text-green-600 dark:text-green-400">Income: {formatCurrency(totalIncome)}</span>
                <span className="text-red-600 dark:text-red-400">Expense: {formatCurrency(totalExpense)}</span>
              </div>
            </div>

            {/* Total Income */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 flex flex-col items-start justify-center border-2 border-green-500">
              <div className="mb-2">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Income</div>
              </div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-green-600 dark:text-green-400 mb-3">
                {formatCurrency(totalIncome)}
              </div>
              <button 
                onClick={handleAddIncome}
                className="w-full bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white py-2 rounded-lg flex items-center justify-center transition-colors text-sm"
                title="Add Income"
              >
                Add Income
              </button>
            </div>

            {/* Total Expense */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 flex flex-col items-start justify-center border-2 border-red-500">
              <div className="mb-2">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Total Expense</div>
              </div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-red-600 dark:text-red-400 mb-3">
                {formatCurrency(totalExpense)}
              </div>
              {!hasBudgets && (
                <div className="text-xs text-yellow-600 dark:text-yellow-400 mb-1 sm:mb-2 text-center">
                  Set budget first!
                </div>
              )}
              <button 
                onClick={handleAddExpense}
                className="w-full bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white py-2 rounded-lg flex items-center justify-center transition-colors text-sm"
                title={hasBudgets ? "Add Expense" : "Set Budget First!"}
              >
                {hasBudgets ? "Add Expense" : "Set Budget First"}
              </button>
            </div>

            {/* Budget Manager */}
            <div 
              className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 flex flex-col items-start justify-center cursor-pointer transition-colors border-2 border-purple-500"
              onClick={() => setShowBudgetForm(true)}
            >
              <div className="mb-2">
                <div className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Budget Manager</div>
              </div>
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-600 dark:text-purple-400 mb-3">
                {budgetCategoriesCount} Categories
              </div>
              {!hasBudgets && (
                <div className="text-xs text-yellow-600 dark:text-yellow-400 mb-1 sm:mb-2 text-center">
                  Set budgets to track expenses
                </div>
              )}
              <button 
                onClick={() => setShowBudgetForm(true)}
                className="w-full bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white py-2 rounded-lg flex items-center justify-center transition-colors text-sm"
                title="Set Budget"
              >
                Set Budget
              </button>
            </div>
          </div>

          {/* ROW 2: Budget Charts Side by Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            {/* Budget vs Actual Spending - FIXED BAR CHART */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div>
                  <div className="text-base sm:text-lg font-semibold">
                    Budget vs Actual Spending
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {hasBudgets ? `${budgetCategoriesCount} budget categories` : 'No budgets set yet'}
                  </div>
                </div>
              </div>
              
              <div className="h-64 sm:h-72">
                {hasBudgets ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={budgetVsActualData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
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
                        name="Budget Limit"
                        fill="#3b82f6"  // Blue for budget
                        radius={[4, 4, 0, 0]}
                        barSize={30}
                      />
                      <Bar 
                        dataKey="actual" 
                        name="Actual Spending"
                        fill="#ec4899"  // Pink for actual spending
                        radius={[4, 4, 0, 0]}
                        barSize={30}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <Target size={32} className="sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-4 text-gray-300 dark:text-gray-600" />
                      <div className="text-base sm:text-lg mb-1 sm:mb-2">No budget set yet</div>
                      <div className="text-xs sm:text-sm mb-3 sm:mb-4">Set budgets first to track expenses</div>
                      <button 
                        onClick={() => setShowBudgetForm(true)}
                        className="px-4 py-2 bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
                      >
                        Set Budget
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {hasBudgets && budgetVsActualData.length > 0 && (
                <div className="mt-4 text-center">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Showing {budgetVsActualData.length} budget categories
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: '#3b82f6' }}></div>
                      <span className="text-xs text-gray-600 dark:text-gray-300">Budget Limit</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded" style={{ backgroundColor: '#ec4899' }}></div>
                      <span className="text-xs text-gray-600 dark:text-gray-300">Actual Spending</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Budget Progress */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div>
                  <div className="text-base sm:text-lg font-semibold">
                    Budget Progress
                  </div>
                </div>
              </div>
            
              <div className="space-y-4 sm:space-y-5">
                {budgetProgressData.length > 0 ? (
                  budgetProgressData.map((item, index) => (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <div className="font-medium text-xs sm:text-sm text-gray-800 dark:text-gray-200">
                            {item.category}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                            {formatCurrency(item.spent)} / {formatCurrency(item.budget)}
                          </span>
                        </div>
                      </div>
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
                    </div>
                  ))
                ) : (
                  <div className="py-6 sm:py-8 text-center text-gray-500 dark:text-gray-400">
                    <div className="flex flex-col items-center justify-center">
                      <Target size={32} className="sm:w-12 sm:h-12 mb-2 sm:mb-4 text-gray-300 dark:text-gray-600" />
                      <div className="text-base sm:text-lg mb-1 sm:mb-2">No budget set yet</div>
                      <div className="text-xs sm:text-sm mb-3 sm:mb-4">Set budgets to start tracking your spending</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ROW 3: Spending Trends and Radial Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            {/* Monthly Spending Trends Chart */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div>
                  <div className="text-base sm:text-lg font-semibold">
                    Monthly Spending Trends
                  </div>
                </div>
              </div>
              <div className="h-64 sm:h-72">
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
            </div>

            {/* Radial Chart for Expense by Category */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
              <div className="flex justify-between items-center mb-4 sm:mb-6">
                <div className="text-base sm:text-lg font-semibold">
                  Expense by Category
                </div>
              </div>
              <div className="h-64 sm:h-72">
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart 
                      innerRadius="10%" 
                      outerRadius="80%" 
                      data={radialChartData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        minAngle={15}
                        background={{ fill: isDark ? '#374151' : '#e5e7eb' }}
                        dataKey="value"
                        stroke={isDark ? '#1f2937' : '#ffffff'}
                        strokeWidth={1}
                      >
                        {radialChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </RadialBar>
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
                    </RadialBarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <PieChartIcon size={32} className="sm:w-12 sm:h-12 mb-2 sm:mb-4 text-gray-300 dark:text-gray-600" />
                      <div className="text-base sm:text-lg mb-1 sm:mb-2">No expense data yet</div>
                      <div className="text-xs sm:text-sm">Add expense transactions to see breakdown</div>
                    </div>
                  </div>
                )}
              </div>
              {categoryData.length > 0 && (
                <div className="flex flex-wrap gap-2 sm:gap-3 mt-4 justify-center">
                  {categoryData.slice(0, 4).map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1 sm:gap-2">
                      <div 
                        className="w-3 h-3 sm:w-4 sm:h-4 rounded" 
                        style={{ backgroundColor: categoryColors[item.name] || pieColors[index % pieColors.length] }}
                      ></div>
                      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">{item.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ROW 4: Import/Export Buttons (Replacing Data Management Card) */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
              <div className="w-full md:w-auto">
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  <button 
                    onClick={() => document.getElementById('csv-import-input').click()}
                    className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg flex items-center gap-2 transition-colors text-sm sm:text-base"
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
                    onClick={handleExportCSV}
                    className="bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg flex items-center gap-2 transition-colors text-sm sm:text-base"
                  >
                    <Download size={16} className="sm:w-5 sm:h-5" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ROW 5: Recent Transactions (without heading) */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sm:p-6">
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
                <div className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-medium">Sort by:</div>
                {/* Category Filter */}
                <div className="relative">
                  <select 
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg appearance-none pr-6 sm:pr-8 transition-colors cursor-pointer text-xs sm:text-sm"
                  >
                    <option value="Category">Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Sort by Date Button */}
                <button 
                  onClick={handleSortByDate}
                  className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg flex items-center gap-1 sm:gap-2 transition-colors text-xs sm:text-sm"
                >
                  Date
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
                  Amount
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
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Name</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Category</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Type</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Amount</th>
                    <th className="py-2 sm:py-3 px-2 sm:px-4 text-left text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length > 0 ? (
                    filteredTransactions.map(transaction => (
                      <tr key={transaction.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors">
                        <td className="py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 truncate max-w-[120px] sm:max-w-none" title={transaction.description}>
                          {transaction.description}
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4">
                          <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs ${transaction.type === 'income' ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-red-500/20 text-red-600 dark:text-red-400'}`}>
                            {transaction.category}
                          </span>
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4">
                          <span className={`text-xs sm:text-sm ${transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {transaction.type === 'income' ? 'Income' : 'Expense'}
                          </span>
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                          {new Date(transaction.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className={`py-3 sm:py-4 px-2 sm:px-4 font-medium text-xs sm:text-sm ${transaction.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </td>
                        <td className="py-3 sm:py-4 px-2 sm:px-4">
                          <div className="flex gap-1 sm:gap-2">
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
                      <td colSpan="6" className="py-6 sm:py-8 text-center text-gray-500 dark:text-gray-400">
                        {userTransactions.length === 0 ? (
                          <div>
                            <div className="text-base sm:text-lg mb-1 sm:mb-2">No transactions yet</div>
                            <div className="text-xs sm:text-sm">{hasBudgets ? 'Click "Add Income" or "Add Expense" to get started' : 'Set budgets first, then add transactions'}</div>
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
                  className="w-full bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base border border-gray-300 dark:border-gray-600"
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
                  className="w-full bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base border border-gray-300 dark:border-gray-600"
                  min="0"
                  step="100"
                  placeholder="Enter monthly budget limit"
                />
              </div>

              {budgetCategory && (
                <div className="bg-gray-50 dark:bg-gray-900 p-2 sm:p-3 rounded-lg border border-gray-200 dark:border-gray-700">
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
                  className="flex-1 py-2 sm:py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg font-semibold text-gray-900 dark:text-white transition-colors text-sm sm:text-base border border-gray-300 dark:border-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSetBudget}
                  disabled={!budgetCategory || !budgetLimit || isNaN(budgetLimit) || parseFloat(budgetLimit) <= 0}
                  className="flex-1 py-2 sm:py-3 bg-gray-800 dark:bg-gray-700 hover:bg-gray-900 dark:hover:bg-gray-600 rounded-lg font-semibold text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base border border-gray-700"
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