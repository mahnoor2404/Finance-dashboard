import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserSessionPersistence
} from "firebase/auth";
import { auth } from "../../lib/firebase";
import { toast } from "react-toastify";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true); // Renamed to authLoading for clarity
  const [actionLoading, setActionLoading] = useState(false); // Separate loading for actions

  // Initialize auth with session persistence
  useEffect(() => {
    // Set session persistence - user logs out when browser closes
    const initializeAuth = async () => {
      try {
        await setPersistence(auth, browserSessionPersistence);
        console.log("Firebase auth persistence set to session");
      } catch (error) {
        console.error("Error setting auth persistence:", error);
      }

      // Listen for auth state changes
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          // User is signed in
          setUser({
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
          });
          
          // REMOVED: Welcome toast - Dashboard will handle it
        } else {
          // User is signed out
          setUser(null);
        }
        setAuthLoading(false);
      });

      // Cleanup subscription
      return () => unsubscribe();
    };

    initializeAuth();
  }, [authLoading]);

  // Sign up with email and password
  const signUp = useCallback(async (email, password, firstName, lastName) => {
    try {
      setActionLoading(true);
      
      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`,
      });

      // Update local user state with the new display name
      setUser({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: `${firstName} ${lastName}`,
        photoURL: userCredential.user.photoURL,
      });

      // Show success notification
      toast.success(`🎉 Welcome ${firstName}! Account created successfully!`, {
        position: "top-left",
        autoClose: 3000,
      });

      return userCredential.user;
    } catch (error) {
      console.error("Sign up error:", error);
      
      // Handle specific Firebase errors
      let errorMessage = "Failed to create account. Please try again.";
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = "This email is already registered. Please sign in instead.";
          break;
        case 'auth/invalid-email':
          errorMessage = "Invalid email address.";
          break;
        case 'auth/operation-not-allowed':
          errorMessage = "Email/password accounts are not enabled.";
          break;
        case 'auth/weak-password':
          errorMessage = "Password is too weak. Please use at least 6 characters.";
          break;
        default:
          errorMessage = error.message;
      }
      
      // Show error notification
      toast.error(`❌ ${errorMessage}`, {
        position: "top-left",
        autoClose: 4000,
      });
      
      throw new Error(errorMessage);
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Sign in with email and password
  const signIn = useCallback(async (email, password) => {
    try {
      setActionLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // REMOVED: Welcome toast - Dashboard will handle it
      
      return userCredential.user;
    } catch (error) {
      console.error("Sign in error:", error);
      
      // Handle specific Firebase errors
      let errorMessage = "Failed to sign in. Please try again.";
      
      switch (error.code) {
        case 'auth/invalid-email':
          errorMessage = "Invalid email address.";
          break;
        case 'auth/user-disabled':
          errorMessage = "This account has been disabled.";
          break;
        case 'auth/user-not-found':
          errorMessage = "No account found with this email. Please sign up first.";
          break;
        case 'auth/wrong-password':
          errorMessage = "Incorrect password. Please try again.";
          break;
        case 'auth/invalid-credential':
          errorMessage = "Invalid email or password. Please try again.";
          break;
        default:
          errorMessage = error.message;
      }
      
      // Show error notification
      toast.error(`❌ ${errorMessage}`, {
        position: "top-left",
        autoClose: 4000,
      });
      
      throw new Error(errorMessage);
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Sign in with Google
  const signInWithGoogle = useCallback(async () => {
    try {
      setActionLoading(true);
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      
      // REMOVED: Welcome toast - Dashboard will handle it
      
      return userCredential.user;
    } catch (error) {
      console.error("Google sign in error:", error);
      
      let errorMessage = "Failed to sign in with Google. Please try again.";
      
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          // Don't show error for cancelled popup
          errorMessage = null;
          break;
        case 'auth/popup-blocked':
          errorMessage = "Pop-up blocked. Please allow pop-ups and try again.";
          break;
        case 'auth/account-exists-with-different-credential':
          errorMessage = "An account already exists with this email using a different sign-in method.";
          break;
        case 'auth/cancelled-popup-request':
          errorMessage = null; // Don't show for cancelled
          break;
        default:
          errorMessage = error.message;
      }
      
      if (errorMessage) {
        toast.error(`❌ ${errorMessage}`, {
          position: "top-left",
          autoClose: 4000,
        });
      }
      
      throw new Error(errorMessage || "Sign in cancelled");
    } finally {
      setActionLoading(false);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      const userName = user?.displayName || 'User';
      setActionLoading(true);
      await signOut(auth);
      
      // Clear any session-related data
      sessionStorage.clear();
      
      // Show logout notification
      toast.info(`👋 Goodbye, ${userName}! You have been logged out.`, {
        position: "top-left",
        autoClose: 3000,
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("❌ Failed to log out. Please try again.", {
        position: "top-left",
        autoClose: 3000,
      });
      throw new Error("Failed to log out. Please try again.");
    } finally {
      setActionLoading(false);
    }
  }, [user]);

  // Combined loading state
  const isLoading = authLoading || actionLoading;

  const value = useMemo(() => ({
    user,
    isLoading, // Changed from loading to isLoading
    authLoading,
    actionLoading,
    signUp,
    signIn,
    signInWithGoogle,
    logout
  }), [user, isLoading, authLoading, actionLoading, signUp, signIn, signInWithGoogle, logout]);

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-white text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};