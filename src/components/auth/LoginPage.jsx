// src/components/auth/LoginPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../theme/ThemeProvider';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'react-toastify';

// Slider data
const slides = [
  {
    image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80",
    title: "Capturing Moments,",
    subtitle: "Creating Memories"
  },
  {
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80",
    title: "Track Your Finances,",
    subtitle: "Build Your Future"
  },
  {
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    title: "Smart Budgeting,",
    subtitle: "Better Living"
  }
];

const LoginPage = () => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // React Hook Form setup
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isValid, isDirty },
    reset,
    watch,
    trigger
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      agreeToTerms: false
    },
    mode: 'onChange'
  });

  const navigate = useNavigate();
  const { user, signUp, signIn, signInWithGoogle } = useAuth();
  const { theme, isDark } = useTheme();

  // If user is already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Main form submission handler
  const onSubmit = async (data) => {
    setLoading(true);
    
    try {
      if (isSignUp) {
        await signUp(data.email, data.password, data.firstName, data.lastName);
      } else {
        await signIn(data.email, data.password);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = () => {
    toast.info('🍎 Apple login coming soon!', {
      position: "top-left",
      autoClose: 3000,
    });
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    reset();
    
    toast.info(!isSignUp ? '📝 Switched to Sign Up mode' : '🔐 Switched to Login mode', {
      position: "top-left",
      autoClose: 2000,
    });
  };

  // Watch for password changes to show validation in real-time
  const passwordValue = watch('password');

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900' : 'bg-gradient-to-br from-gray-100 via-purple-50 to-gray-100'} flex items-center justify-center p-2 sm:p-4 transition-colors duration-300`}>
      <div className={`w-full max-w-6xl mx-auto ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row transition-colors duration-300`}>
        {/* Left Side - Slider */}
        <div className={`relative w-full md:w-1/2 ${isDark ? 'bg-gradient-to-br from-purple-600 to-indigo-700' : 'bg-gradient-to-br from-purple-400 to-indigo-500'} p-4 sm:p-6 md:p-8 flex flex-col justify-between min-h-[300px] sm:min-h-[350px] md:min-h-[600px] transition-colors duration-300`}>
          {/* Header with Theme Toggle */}
          <div className="flex items-center justify-between">
            <div className={`text-xl sm:text-2xl md:text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>AMU</div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={switchMode}
                className={`text-xs sm:text-sm hover:underline transition-colors ${isDark ? 'text-white hover:text-gray-300' : 'text-gray-900 hover:text-gray-700'}`}
              >
                {isSignUp ? 'Back to login' : 'Create account'} →
              </button>
            </div>
          </div>

          {/* Slider Content */}
          <div className="flex-1 flex items-center justify-center">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
              style={{
                backgroundImage: `url(${slides[currentSlide].image})`,
                opacity: isDark ? 0.3 : 0.2
              }}
            />
            <div className="relative z-10 text-center px-2 sm:px-4">
              <h2 className={`text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-light mb-1 sm:mb-2 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {slides[currentSlide].title}
              </h2>
              <p className={`text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-light transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {slides[currentSlide].subtitle}
              </p>
            </div>
          </div>

          {/* Slider Controls */}
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <button
              onClick={prevSlide}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors hover:scale-105 ${isDark ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-black/10 hover:bg-black/20 text-gray-900'}`}
            >
              <ChevronLeft size={16} className="sm:w-5 sm:h-5" />
            </button>
            <div className="flex gap-1 sm:gap-2">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-1.5 sm:h-2 rounded-full cursor-pointer transition-all duration-300 ${
                    idx === currentSlide 
                      ? (isDark ? 'w-6 sm:w-8 bg-white' : 'w-6 sm:w-8 bg-gray-900') 
                      : (isDark ? 'w-1.5 sm:w-2 bg-white/50' : 'w-1.5 sm:w-2 bg-gray-900/50')
                  }`}
                />
              ))}
            </div>
            <button
              onClick={nextSlide}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-colors hover:scale-105 ${isDark ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-black/10 hover:bg-black/20 text-gray-900'}`}
            >
              <ChevronRight size={16} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className={`w-full md:w-1/2 p-4 sm:p-6 md:p-8 lg:p-12 transition-colors duration-300 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="max-w-md mx-auto">
            <h1 className={`text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {isSignUp ? 'Create an account' : 'Welcome back'}
            </h1>
            <p className={`mb-4 sm:mb-6 md:mb-8 text-sm sm:text-base transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {isSignUp ? (
                <>
                  Already have an account?{' '}
                  <button
                    onClick={switchMode}
                    className="text-purple-500 hover:text-purple-600 hover:underline transition-colors"
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  Don't have an account?{' '}
                  <button
                    onClick={switchMode}
                    className="text-purple-500 hover:text-purple-600 hover:underline transition-colors"
                  >
                    Sign up
                  </button>
                </>
              )}
            </p>

            <form onSubmit={handleSubmit(onSubmit)}>
              {isSignUp && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4">
                  <div>
                    <input
                      type="text"
                      placeholder="First name"
                      {...register("firstName", { 
                        required: isSignUp ? "First name is required" : false,
                        pattern: {
                          value: /^[A-Za-z\s]+$/,
                          message: "First name should contain only alphabets"
                        },
                        minLength: {
                          value: 2,
                          message: "First name must be at least 2 characters"
                        },
                        maxLength: {
                          value: 50,
                          message: "First name cannot exceed 50 characters"
                        }
                      })}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 text-sm sm:text-base ${errors.firstName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Last name"
                      {...register("lastName", { 
                        required: isSignUp ? "Last name is required" : false,
                        pattern: {
                          value: /^[A-Za-z\s]+$/,
                          message: "Last name should contain only alphabets"
                        },
                        minLength: {
                          value: 2,
                          message: "Last name must be at least 2 characters"
                        },
                        maxLength: {
                          value: 50,
                          message: "Last name cannot exceed 50 characters"
                        }
                      })}
                      className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 text-sm sm:text-base ${errors.lastName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="mb-3 sm:mb-4">
                <input
                  type="email"
                  placeholder="Email"
                  {...register("email", { 
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address"
                    },
                    maxLength: {
                      value: 100,
                      message: "Email cannot exceed 100 characters"
                    }
                  })}
                  className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 text-sm sm:text-base ${errors.email ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="mb-3 sm:mb-4">
                <input
                  type="password"
                  placeholder="Password"
                  {...register("password", { 
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters"
                    },
                    maxLength: {
                      value: 100,
                      message: "Password cannot exceed 100 characters"
                    },
                    pattern: {
                      value: /^(?=.*[a-zA-Z])/,
                      message: "Password must contain at least one letter"
                    }
                  })}
                  className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 text-sm sm:text-base ${errors.password ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                />
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                )}
                {passwordValue && passwordValue.length > 0 && passwordValue.length < 6 && (
                  <p className="text-yellow-500 text-xs mt-1">
                    {6 - passwordValue.length} more character(s) needed
                  </p>
                )}
                {passwordValue && passwordValue.length >= 6 && !errors.password && (
                  <p className="text-green-500 text-xs mt-1">
                    ✓ Password strength: Good
                  </p>
                )}
              </div>

              {isSignUp && (
                <div className="mb-4 sm:mb-6">
                  <label className="flex items-start sm:items-center gap-2 cursor-pointer transition-colors duration-300">
                    <input
                      type="checkbox"
                      {...register("agreeToTerms", { 
                        required: "You must agree to the Terms & Conditions" 
                      })}
                      className={`w-4 h-4 mt-0.5 sm:mt-0 rounded border focus:ring-purple-500 transition-colors duration-300 ${errors.agreeToTerms ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-purple-500' : 'bg-white text-purple-600'}`}
                    />
                    <span className={`text-xs sm:text-sm transition-colors duration-300 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      I agree to the{' '}
                      <span className="text-purple-500 hover:text-purple-600 transition-colors">Terms & Conditions</span>
                    </span>
                  </label>
                  {errors.agreeToTerms && (
                    <p className="text-red-500 text-xs mt-1">{errors.agreeToTerms.message}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (isSignUp && !isValid)}
                className={`w-full py-2 sm:py-3 rounded-lg font-medium transition-all duration-300 mb-4 sm:mb-6 transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base ${
                  loading || (isSignUp && !isValid) 
                    ? 'opacity-50 cursor-not-allowed bg-gradient-to-r from-purple-400 to-purple-500 text-white' 
                    : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Please wait...
                  </span>
                ) : (
                  isSignUp ? 'Create account' : 'Log in'
                )}
              </button>
            </form>

            <div className="relative mb-4 sm:mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className={`w-full border-t transition-colors duration-300 ${isDark ? 'border-gray-600' : 'border-gray-300'}`}></div>
              </div>
              <div className="relative flex justify-center text-xs sm:text-sm">
                <span className={`px-2 sm:px-4 transition-colors duration-300 ${isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'}`}>
                  or {isSignUp ? 'register' : 'login'} with
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                className={`flex items-center justify-center gap-2 px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg border transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Google
              </button>
              <button
                onClick={handleAppleSignIn}
                disabled={loading}
                className={`flex items-center justify-center gap-2 px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg border transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                Apple
              </button>
            </div>

            {/* Debug info - hide on very small screens */}
            <div className={`mt-4 sm:mt-6 text-xs text-center transition-colors duration-300 hidden xs:block ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              Current theme: {theme} mode
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;