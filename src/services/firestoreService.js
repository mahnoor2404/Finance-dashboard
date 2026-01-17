// src/services/firestoreService.js
import { db } from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';

// Collection names
const TRANSACTIONS_COLLECTION = 'transactions';
const BUDGETS_COLLECTION = 'budgets';

// User's transactions operations
export const firestoreService = {
  // Save user's transaction to Firestore
  async saveTransaction(userId, transaction) {
    try {
      const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transaction.id);
      await setDoc(transactionRef, {
        ...transaction,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Error saving transaction:', error);
      throw error;
    }
  },

  // Get all transactions for a specific user
  async getUserTransactions(userId) {
    try {
      const transactionsRef = collection(db, TRANSACTIONS_COLLECTION);
      const q = query(
        transactionsRef, 
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const transactions = [];
      
      querySnapshot.forEach((doc) => {
        transactions.push({ id: doc.id, ...doc.data() });
      });
      
      return transactions;
    } catch (error) {
      console.error('Error getting transactions:', error);
      throw error;
    }
  },

  // Update a transaction
  async updateTransaction(transactionId, updates) {
    try {
      const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
      await updateDoc(transactionRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  },

  // Delete a transaction
  async deleteTransaction(transactionId) {
    try {
      const transactionRef = doc(db, TRANSACTIONS_COLLECTION, transactionId);
      await deleteDoc(transactionRef);
      return true;
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  // Save/Update user's budget
  async saveBudget(userId, budget) {
    try {
      // Create a unique ID for budget (category + userId)
      const budgetId = `${budget.category}_${userId}`;
      const budgetRef = doc(db, BUDGETS_COLLECTION, budgetId);
      
      await setDoc(budgetRef, {
        ...budget,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true }); // merge: true updates if exists, creates if not
      
      return true;
    } catch (error) {
      console.error('Error saving budget:', error);
      throw error;
    }
  },

  // Get all budgets for a specific user
  async getUserBudgets(userId) {
    try {
      const budgetsRef = collection(db, BUDGETS_COLLECTION);
      const q = query(budgetsRef, where('userId', '==', userId));
      
      const querySnapshot = await getDocs(q);
      const budgets = [];
      
      querySnapshot.forEach((doc) => {
        budgets.push({ id: doc.id, ...doc.data() });
      });
      
      return budgets;
    } catch (error) {
      console.error('Error getting budgets:', error);
      throw error;
    }
  },

  // Delete a budget
  async deleteBudget(budgetId) {
    try {
      const budgetRef = doc(db, BUDGETS_COLLECTION, budgetId);
      await deleteDoc(budgetRef);
      return true;
    } catch (error) {
      console.error('Error deleting budget:', error);
      throw error;
    }
  },

  // Import multiple transactions
  async importTransactions(userId, transactions) {
    try {
      const batchPromises = transactions.map(transaction => 
        this.saveTransaction(userId, transaction)
      );
      await Promise.all(batchPromises);
      return true;
    } catch (error) {
      console.error('Error importing transactions:', error);
      throw error;
    }
  },

  // Export user data (transactions + budgets)
  async exportUserData(userId) {
    try {
      const [transactions, budgets] = await Promise.all([
        this.getUserTransactions(userId),
        this.getUserBudgets(userId)
      ]);
      
      return {
        transactions,
        budgets,
        exportedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  }
};

export default firestoreService;