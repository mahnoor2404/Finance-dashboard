import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  transactions: [],
  categories: ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Others'],
  budgets: [
    { category: 'Food', limit: 10000, spent: 0 },
    { category: 'Transport', limit: 5000, spent: 0 },
    { category: 'Entertainment', limit: 8000, spent: 0 },
  ],
};

const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    addTransaction: (state, action) => {
      const newTransaction = {
        ...action.payload,
        id: Date.now().toString(),
      };
      state.transactions.push(newTransaction);

      if (newTransaction.type === 'expense') {
        const budget = state.budgets.find(b => b.category === newTransaction.category);
        if (budget) {
          budget.spent += newTransaction.amount;
        }
      }
    },
    
    updateTransaction: (state, action) => {
      const index = state.transactions.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        const oldTransaction = state.transactions[index];
        
        if (oldTransaction.type === 'expense') {
          const oldBudget = state.budgets.find(b => b.category === oldTransaction.category);
          if (oldBudget) {
            oldBudget.spent -= oldTransaction.amount;
          }
        }

        state.transactions[index] = action.payload;

        if (action.payload.type === 'expense') {
          const newBudget = state.budgets.find(b => b.category === action.payload.category);
          if (newBudget) {
            newBudget.spent += action.payload.amount;
          }
        }
      }
    },
    
    deleteTransaction: (state, action) => {
      const transaction = state.transactions.find(t => t.id === action.payload);
      
      if (transaction && transaction.type === 'expense') {
        const budget = state.budgets.find(b => b.category === transaction.category);
        if (budget) {
          budget.spent -= transaction.amount;
        }
      }
      
      state.transactions = state.transactions.filter(t => t.id !== action.payload);
    },
    
    updateBudget: (state, action) => {
      const { category, limit } = action.payload;
      const budget = state.budgets.find(b => b.category === category);
      if (budget) {
        budget.limit = limit;
      }
    },
  },
});

export const { 
  addTransaction, 
  updateTransaction, 
  deleteTransaction, 
  updateBudget 
} = financeSlice.actions;

export default financeSlice.reducer;