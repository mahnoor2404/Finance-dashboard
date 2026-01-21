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
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-100'} flex items-center justify-center p-0 transition-colors duration-300`}>
      <div className={`w-full mx-auto ${isDark ? 'bg-gray-800' : 'bg-white'} flex flex-col lg:flex-row transition-colors duration-300 h-screen`}>
        {/* Left Side - Slider - Hidden on mobile, visible on lg and above */}
        <div className={`hidden lg:block relative w-full lg:w-1/2 ${isDark ? 'bg-gray-800' : 'bg-gray-100'} min-h-screen transition-colors duration-300`}>
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{
              backgroundImage: `url(${slides[currentSlide].image})`,
              opacity: 0.7
            }}
          />
          
          {/* Expense Tracker on top left of slider */}
          <div className="absolute top-0 left-0 z-10 p-8">
            <div className={`text-3xl xl:text-4xl 2xl:text-5xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Expense Tracker
            </div>
          </div>
          
          {/* Slider Content - Absolutely positioned at bottom */}
          <div className="absolute bottom-32 left-0 right-0 z-10">
            <div className="text-center px-8">
              <h2 className={`text-5xl xl:text-6xl 2xl:text-7xl font-light mb-4 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {slides[currentSlide].title}
              </h2>
              <p className={`text-4xl xl:text-5xl 2xl:text-6xl font-light transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {slides[currentSlide].subtitle}
              </p>
            </div>
          </div>

          {/* Slider Controls - Below slider text */}
          <div className="absolute bottom-10 left-0 right-0 z-10">
            <div className="flex items-center justify-center gap-6 px-8">
              <button
                onClick={prevSlide}
                className={`w-12 h-12 xl:w-14 xl:h-14 rounded-full flex items-center justify-center transition-colors hover:scale-105 ${isDark ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-black/10 hover:bg-black/20 text-gray-900'}`}
              >
                <ChevronLeft size={28} />
              </button>
              <div className="flex gap-3">
                {slides.map((_, idx) => (
                  <div
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 xl:h-3 rounded-full cursor-pointer transition-all duration-300 ${
                      idx === currentSlide 
                        ? (isDark ? 'w-12 xl:w-16 bg-white' : 'w-12 xl:w-16 bg-gray-900') 
                        : (isDark ? 'w-2 xl:w-3 bg-white/50' : 'w-2 xl:w-3 bg-gray-900/50')
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={nextSlide}
                className={`w-12 h-12 xl:w-14 xl:h-14 rounded-full flex items-center justify-center transition-colors hover:scale-105 ${isDark ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-black/10 hover:bg-black/20 text-gray-900'}`}
              >
                <ChevronRight size={28} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side - Form - Full width on mobile, half width on lg and above */}
        <div className={`w-full lg:w-1/2 p-4 md:p-6 lg:p-12 xl:p-16 2xl:p-20 transition-colors duration-300 ${isDark ? 'bg-gray-800' : 'bg-white'} flex flex-col h-screen overflow-y-auto`}>
          {/* Mobile header - Only switch mode button */}
          <div className="lg:hidden flex justify-end items-center mb-4">
            <button 
              onClick={switchMode}
              className={`text-sm hover:underline transition-colors ${isDark ? 'text-white hover:text-gray-300' : 'text-gray-900 hover:text-gray-700'}`}
            >
              {isSignUp ? 'Login' : 'Sign up'} →
            </button>
          </div>

          {/* FORM CONTENT STARTS LOWER - Added margin-top to push everything down */}
          <div className="flex-1 flex flex-col justify-center mt-12 lg:mt-24 xl:mt-32">
            {/* Form heading - Centered for both mobile and desktop - NOT BOLD and LARGER FONT SIZE */}
            <div className="text-center mb-4 lg:mb-6">
              <h1 className={`text-2xl md:text-3xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-normal transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {isSignUp ? 'Create an account' : 'Welcome back'}
              </h1>
            </div>

            {/* Switch mode link - Centered */}
            <div className="text-center mb-8 lg:mb-10">
              <p className={`text-sm md:text-base lg:text-lg xl:text-xl 2xl:text-2xl transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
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
            </div>

            {/* Form container - INCREASED MAX WIDTH FOR LONGER INPUT FIELDS */}
            <div className="w-full max-w-md lg:max-w-xl xl:max-w-3xl 2xl:max-w-4xl mx-auto">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 lg:space-y-8 xl:space-y-10">
                {isSignUp && (
                  <div className="grid grid-cols-2 gap-4 lg:gap-8 xl:gap-10">
                    <div>
                      <input
                        type="text"
                        placeholder="First Name"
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
                        className={`w-full px-3 py-2 lg:px-8 lg:py-6 xl:px-12 xl:py-7 2xl:px-14 2xl:py-8 text-sm lg:text-xl xl:text-2xl 2xl:text-3xl rounded-xl border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.firstName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                      />
                      {errors.firstName && (
                        <p className="text-red-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">{errors.firstName.message}</p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Last Name"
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
                        className={`w-full px-3 py-2 lg:px-8 lg:py-6 xl:px-12 xl:py-7 2xl:px-14 2xl:py-8 text-sm lg:text-xl xl:text-2xl 2xl:text-3xl rounded-xl border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.lastName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                      />
                      {errors.lastName && (
                        <p className="text-red-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">{errors.lastName.message}</p>
                      )}
                    </div>
                  </div>
                )}

                <div>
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
                    className={`w-full px-3 py-2 lg:px-8 lg:py-6 xl:px-12 xl:py-7 2xl:px-14 2xl:py-8 text-sm lg:text-xl xl:text-2xl 2xl:text-3xl rounded-xl border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.email ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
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
                    className={`w-full px-3 py-2 lg:px-8 lg:py-6 xl:px-12 xl:py-7 2xl:px-14 2xl:py-8 text-sm lg:text-xl xl:text-2xl 2xl:text-3xl rounded-xl border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.password ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                  />
                  {errors.password && (
                    <p className="text-red-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">{errors.password.message}</p>
                  )}
                  {passwordValue && passwordValue.length > 0 && passwordValue.length < 6 && (
                    <p className="text-yellow-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">
                      {6 - passwordValue.length} more character(s) needed
                    </p>
                  )}
                  {passwordValue && passwordValue.length >= 6 && !errors.password && (
                    <p className="text-green-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">
                      ✓ Password strength: Good
                    </p>
                  )}
                </div>

                {isSignUp && (
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer transition-colors duration-300">
                      <input
                        type="checkbox"
                        {...register("agreeToTerms", { 
                          required: "You must agree to the Terms & Conditions" 
                        })}
                        className={`w-4 h-4 lg:w-7 lg:h-7 xl:w-8 xl:h-8 2xl:w-10 2xl:h-10 rounded border focus:ring-purple-500 transition-colors duration-300 ${errors.agreeToTerms ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-purple-500' : 'bg-white text-purple-600'}`}
                      />
                      <span className={`text-xs lg:text-xl xl:text-2xl 2xl:text-3xl transition-colors duration-300 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        I agree to the{' '}
                        <span className="text-purple-500 hover:text-purple-600 transition-colors">Terms & Conditions</span>
                      </span>
                    </label>
                    {errors.agreeToTerms && (
                      <p className="text-red-500 text-xs lg:text-lg xl:text-xl 2xl:text-2xl mt-1">{errors.agreeToTerms.message}</p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || (isSignUp && !isValid)}
                  className={`w-full py-3 lg:py-5 xl:py-6 2xl:py-7 rounded-xl font-medium text-sm lg:text-lg xl:text-xl 2xl:text-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                    loading || (isSignUp && !isValid) 
                      ? 'opacity-50 cursor-not-allowed bg-gradient-to-r from-purple-400 to-purple-500 text-white' 
                      : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white'
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 lg:w-6 lg:h-6 xl:w-7 xl:h-7 2xl:w-8 2xl:h-8 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      Please wait...
                    </span>
                  ) : (
                    isSignUp ? 'Create account' : 'Log in'
                  )}
                </button>
              </form>

              <div className="relative my-6 lg:my-10 xl:my-12">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t-2 transition-colors duration-300 ${isDark ? 'border-gray-600' : 'border-gray-300'}`}></div>
                </div>
                <div className="relative flex justify-center text-sm lg:text-lg xl:text-xl 2xl:text-2xl">
                  <span className={`px-4 lg:px-6 transition-colors duration-300 ${isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'}`}>
                    or {isSignUp ? 'register' : 'login'} with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:gap-8 xl:gap-10">
                <button
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className={`flex items-center justify-center gap-2 px-3 py-2 lg:py-4 xl:py-5 2xl:py-6 rounded-xl border text-sm lg:text-lg xl:text-xl 2xl:text-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
                >
                  <svg className="w-4 h-4 lg:w-6 lg:h-6 xl:w-7 xl:h-7 2xl:w-8 2xl:h-8" viewBox="0 0 24 24">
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
                  className={`flex items-center justify-center gap-2 px-3 py-2 lg:py-4 xl:py-5 2xl:py-6 rounded-xl border text-sm lg:text-lg xl:text-xl 2xl:text-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
                >
                  <svg className="w-4 h-4 lg:w-6 lg:h-6 xl:w-7 xl:h-7 2xl:w-8 2xl:h-8" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  Apple
                </button>
              </div>
            </div>
          </div>
          {/* FORM CONTENT ENDS */}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;