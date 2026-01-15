import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  showTransactionForm: false,
  editingTransaction: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setShowTransactionForm: (state, action) => {
      state.showTransactionForm = action.payload;
    },
    setEditingTransaction: (state, action) => {
      state.editingTransaction = action.payload;
    },
  },
});

export const { 
  setShowTransactionForm, 
  setEditingTransaction 
} = uiSlice.actions;

export default uiSlice.reducer;