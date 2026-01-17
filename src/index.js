import { configureStore } from '@reduxjs/toolkit';
import financeReducer from './slices/financeSlice';
import uiReducer from './slices/uiSlice';
// Import other reducers if you have them

// Load state from localStorage with user-specific key
const loadState = () => {
  try {
    // Try to get current user ID (you might need to adjust this)
    const userId = localStorage.getItem('currentUserId') || 'default';
    const key = `reduxState_${userId}`;
    
    const serializedState = localStorage.getItem(key);
    if (serializedState === null) {
      return undefined;
    }
    return JSON.parse(serializedState);
  } catch (err) {
    console.error('Error loading state from localStorage:', err);
    return undefined;
  }
};

// Save state to localStorage with user-specific key
const saveState = (state) => {
  try {
    // Try to get current user ID from state
    const userId = state?.auth?.user?.uid || 
                   state?.auth?.user?.id || 
                   localStorage.getItem('currentUserId') || 
                   'default';
    const key = `reduxState_${userId}`;
    
    const serializedState = JSON.stringify(state);
    localStorage.setItem(key, serializedState);
    
    // Also save the current user ID for loading later
    if (state?.auth?.user?.uid) {
      localStorage.setItem('currentUserId', state.auth.user.uid);
    }
  } catch (err) {
    console.error('Error saving state to localStorage:', err);
  }
};

// Load the persisted state
const persistedState = loadState();

// Create store with persisted state
const store = configureStore({
  reducer: {
    finance: financeReducer,
    ui: uiReducer,
    // Add other reducers here
  },
  preloadedState: persistedState,
});

// Subscribe to store changes and save to localStorage
store.subscribe(() => {
  saveState(store.getState());
});

export default store;