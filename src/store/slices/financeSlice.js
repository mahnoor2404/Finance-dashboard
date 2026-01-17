import { createSlice } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import firestoreService from '../../services/firestoreService';

// Helper function to load cached data from localStorage
const loadCachedData = (userId) => {
  try {
    if (!userId) return null;
    const cachedData = localStorage.getItem(`financeData_${userId}`);
    return cachedData ? JSON.parse(cachedData) : null;
  } catch (error) {
    console.error('Error loading cached data:', error);
    return null;
  }
};

// Helper function to save data to localStorage cache
const saveToCache = (userId, data) => {
  try {
    if (userId) {
      localStorage.setItem(`financeData_${userId}`, JSON.stringify(data));
    }
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
};

const initialState = {
  transactions: [],
  categories: ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Others', 'Income'],
  budgets: [],
  history: [],
  historyIndex: -1,
  isLoading: false,
  lastSyncTime: null,
};

const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    setTransactions: (state, action) => {
      state.transactions = action.payload;
    },
    
    setBudgets: (state, action) => {
      state.budgets = action.payload;
    },
    
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    
    setLastSyncTime: (state, action) => {
      state.lastSyncTime = action.payload;
    },
    
    addTransaction: (state, action) => {
      const transaction = action.payload;
      
      // Ensure transaction has an ID
      if (!transaction.id) {
        transaction.id = Date.now().toString();
      }
      
      state.transactions.unshift(transaction);
      
      // Save to cache
      if (transaction.userId) {
        saveToCache(transaction.userId, {
          transactions: state.transactions,
          budgets: state.budgets,
        });
      }
      
      // Notification is now handled in TransactionForm component
    },
    
    updateTransaction: (state, action) => {
      const updatedTransaction = action.payload;
      const index = state.transactions.findIndex(t => t.id === updatedTransaction.id);
      if (index !== -1) {
        state.transactions[index] = updatedTransaction;
      }
      
      // Save to cache
      if (updatedTransaction.userId) {
        saveToCache(updatedTransaction.userId, {
          transactions: state.transactions,
          budgets: state.budgets,
        });
      }
      
      // Notification is now handled in TransactionForm component
    },
    
    deleteTransaction: (state, action) => {
      const id = action.payload;
      const transaction = state.transactions.find(t => t.id === id);
      state.transactions = state.transactions.filter(t => t.id !== id);
      
      // Save to cache
      if (transaction?.userId) {
        saveToCache(transaction.userId, {
          transactions: state.transactions,
          budgets: state.budgets,
        });
      }
      
      if (transaction) {
        toast.success(`✅ ${transaction.type === 'income' ? 'Income' : 'Expense'} deleted successfully!`, {
          position: "top-left",
          autoClose: 3000,
        });
      }
    },
    
    updateBudget: (state, action) => {
      const { category, limit, userId } = action.payload;
      
      // Find if budget already exists for this category and user
      const existingBudgetIndex = state.budgets.findIndex(
        b => b.category === category && b.userId === userId
      );
      
      if (existingBudgetIndex >= 0) {
        // Update existing budget
        state.budgets[existingBudgetIndex].limit = limit;
        toast.success(`✅ Budget for ${category} updated to ₹${limit}`, {
          position: "top-left",
          autoClose: 3000,
        });
      } else {
        // Add new budget
        const newBudget = {
          id: Date.now().toString(),
          category,
          limit,
          userId,
          createdAt: new Date().toISOString()
        };
        state.budgets.push(newBudget);
        toast.success(`✅ Budget set for ${category}: ₹${limit}`, {
          position: "top-left",
          autoClose: 3000,
        });
      }
      
      // Save to cache
      if (userId) {
        saveToCache(userId, {
          transactions: state.transactions,
          budgets: state.budgets,
        });
      }
    },
    
    undo: (state) => {
      if (state.historyIndex > 0) {
        state.historyIndex--;
        const prevState = state.history[state.historyIndex];
        state.transactions = prevState.transactions;
        state.budgets = prevState.budgets;
      }
    },
    
    redo: (state) => {
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex++;
        const nextState = state.history[state.historyIndex];
        state.transactions = nextState.transactions;
        state.budgets = nextState.budgets;
      }
    },
    
    resetFinance: (state) => {
      state.transactions = [];
      state.budgets = [];
      state.history = [];
      state.historyIndex = -1;
      state.lastSyncTime = null;
    },
  },
});

// Create async thunks for Firestore operations
export const loadUserData = (userId) => async (dispatch) => {
  try {
    if (!userId) return;
    
    dispatch(setLoading(true));
    
    // First, try to load from cache for instant display
    const cachedData = loadCachedData(userId);
    if (cachedData) {
      dispatch(setTransactions(cachedData.transactions || []));
      dispatch(setBudgets(cachedData.budgets || []));
    }
    
    // Then load from Firestore (real data)
    const [transactions, budgets] = await Promise.all([
      firestoreService.getUserTransactions(userId),
      firestoreService.getUserBudgets(userId)
    ]);
    
    dispatch(setTransactions(transactions));
    dispatch(setBudgets(budgets));
    dispatch(setLastSyncTime(new Date().toISOString()));
    
    // Update cache with fresh data
    saveToCache(userId, {
      transactions,
      budgets,
    });
    
    toast.success('📊 Data loaded successfully!', {
      position: "top-left",
      autoClose: 3000,
    });
  } catch (error) {
    console.error('Error loading user data:', error);
    if (!cachedData) {
      toast.error('❌ Failed to load data', {
        position: "top-left",
        autoClose: 3000,
      });
    }
  } finally {
    dispatch(setLoading(false));
  }
};

export const saveTransaction = (transaction) => async (dispatch, getState) => {
  try {
    await firestoreService.saveTransaction(transaction.userId, transaction);
    // Success is handled by the sync with Firestore
  } catch (error) {
    console.error('Error saving transaction to Firestore:', error);
    toast.error('❌ Failed to save transaction to cloud', {
      position: "top-left",
      autoClose: 3000,
    });
    
    // Even if Firestore fails, keep it locally
    const state = getState();
    saveToCache(transaction.userId, {
      transactions: state.finance.transactions,
      budgets: state.finance.budgets,
    });
  }
};

export const saveBudget = (budgetData) => async (dispatch, getState) => {
  try {
    await firestoreService.saveBudget(budgetData.userId, budgetData);
    // Success is handled by the sync with Firestore
  } catch (error) {
    console.error('Error saving budget to Firestore:', error);
    toast.error('❌ Failed to save budget to cloud', {
      position: "top-left",
      autoClose: 3000,
    });
    
    // Even if Firestore fails, keep it locally
    const state = getState();
    saveToCache(budgetData.userId, {
      transactions: state.finance.transactions,
      budgets: state.finance.budgets,
    });
  }
};

export const { 
  addTransaction, 
  updateTransaction, 
  deleteTransaction, 
  updateBudget,
  undo,
  redo,
  resetFinance,
  setTransactions,
  setBudgets,
  setLoading,
  setLastSyncTime
} = financeSlice.actions;

export default financeSlice.reducer;