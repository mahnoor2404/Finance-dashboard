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
          {/* Background Image with darker overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-500"
            style={{
              backgroundImage: `url(${slides[currentSlide].image})`,
              opacity: 0.7
            }}
          />
          
          {/* Dark overlay to improve text visibility */}
          <div className="absolute inset-0 bg-black/30"></div>
          
          {/* Expense Tracker on top left of slider - SMALLER */}
          <div className="absolute top-0 left-0 z-20 p-4 lg:p-4 xl:p-5">
            <div className={`text-lg lg:text-lg xl:text-xl 2xl:text-xl font-bold ${isDark ? 'text-white' : 'text-white'}`}>
              Expense Tracker
            </div>
          </div>
          
          {/* Back to website on top right of slider - SMALLER */}
          <div className="absolute top-0 right-0 z-20 p-4 lg:p-4 xl:p-5">
            <button 
              className={`text-sm lg:text-sm xl:text-base 2xl:text-base font-normal hover:underline transition-all duration-300 ${isDark ? 'text-white hover:text-gray-200' : 'text-white hover:text-gray-200'}`}
              onClick={() => window.history.back()}
            >
              Back to Website →
            </button>
          </div>
          
          {/* Slider Content - Absolutely positioned at bottom - SMALLER */}
          <div className="absolute bottom-16 lg:bottom-16 xl:bottom-20 left-0 right-0 z-20">
            <div className="text-center px-6 lg:px-6 xl:px-8">
              <h2 className={`text-lg lg:text-lg xl:text-xl 2xl:text-2xl font-light mb-2 ${isDark ? 'text-white' : 'text-white'}`}>
                {slides[currentSlide].title}
              </h2>
              <p className={`text-base lg:text-base xl:text-lg 2xl:text-xl font-light ${isDark ? 'text-white' : 'text-white'}`}>
                {slides[currentSlide].subtitle}
              </p>
            </div>
          </div>

          {/* Slider Controls - Below slider text - SMALLER */}
          <div className="absolute bottom-6 lg:bottom-6 xl:bottom-8 left-0 right-0 z-20">
            <div className="flex items-center justify-center gap-3 lg:gap-3 xl:gap-4 px-6">
              <button
                onClick={prevSlide}
                className={`w-6 h-6 lg:w-6 lg:h-6 xl:w-7 xl:h-7 rounded-full flex items-center justify-center transition-all hover:scale-105 bg-white/20 hover:bg-white/30 text-white`}
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex gap-1.5 lg:gap-1.5 xl:gap-2">
                {slides.map((_, idx) => (
                  <div
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-1 lg:h-1 xl:h-1.5 rounded-full cursor-pointer transition-all duration-300 ${
                      idx === currentSlide 
                        ? 'w-6 lg:w-6 xl:w-7 bg-white' 
                        : 'w-1 lg:w-1 xl:w-1.5 bg-white/50'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={nextSlide}
                className={`w-6 h-6 lg:w-6 lg:h-6 xl:w-7 xl:h-7 rounded-full flex items-center justify-center transition-all hover:scale-105 bg-white/20 hover:bg-white/30 text-white`}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side - Form - Full width on mobile, half width on lg and above */}
        <div className={`w-full lg:w-1/2 p-4 md:p-4 lg:p-6 xl:p-8 2xl:p-10 transition-colors duration-300 ${isDark ? 'bg-gray-800' : 'bg-white'} flex flex-col h-screen overflow-y-auto`}>
          {/* FORM CONTENT - Removed mobile header with arrow */}
          <div className="flex-1 flex flex-col justify-center">
            {/* Form container - WIDER ON MOBILE */}
            <div className="w-full max-w-md lg:max-w-xs xl:max-w-sm 2xl:max-w-md mx-auto">
              {/* Form heading - ONE SIZE LARGER ON MOBILE */}
              <div className="text-center mb-1 lg:mb-1 xl:mb-5 2xl:mb-6">
                <h1 className={`text-4xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-normal transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {isSignUp ? 'Create an account' : 'Welcome back'}
                </h1>
                {/* ADDED: "Please enter your details" text under Welcome back heading */}
                {!isSignUp && (
                  <p className={`text-sm lg:text-sm xl:text-sm 2xl:text-base mt-2 transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Please enter your details
                  </p>
                )}
              </div>

              {/* For Sign Up mode: Keep switch link here - ONE STEP HIGHER */}
              {isSignUp && (
                <div className="text-center mb-0 lg:mb-0 xl:mb-5">
                  <p className={`text-sm lg:text-sm xl:text-sm 2xl:text-base transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Already have an account?{' '}
                    <button
                      onClick={switchMode}
                      className="text-purple-500 hover:text-purple-600 hover:underline transition-colors font-medium"
                    >
                      Log in
                    </button>
                  </p>
                </div>
              )}

              {/* Form with MORE SPACE BETWEEN INPUT FIELDS ON MOBILE - ADDED TOP MARGIN TO MOVE FORM DOWN */}
              <div className="mt-3 lg:mt-3">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 lg:space-y-3 xl:space-y-4">
                  {isSignUp && (
                    <div className="grid grid-cols-2 gap-3 lg:gap-3 xl:gap-4">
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
                          className={`w-full px-4 py-2.5 lg:px-3 lg:py-2 xl:px-4 xl:py-2.5 2xl:px-5 2xl:py-3 text-base lg:text-sm xl:text-base 2xl:text-base rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.firstName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                        />
                        {errors.firstName && (
                          <p className="text-red-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">{errors.firstName.message}</p>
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
                          className={`w-full px-4 py-2.5 lg:px-3 lg:py-2 xl:px-4 xl:py-2.5 2xl:px-5 2xl:py-3 text-base lg:text-sm xl:text-base 2xl:text-base rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.lastName ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                        />
                        {errors.lastName && (
                          <p className="text-red-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">{errors.lastName.message}</p>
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
                      className={`w-full px-4 py-2.5 lg:px-3 lg:py-2 xl:px-4 xl:py-2.5 2xl:px-5 2xl:py-3 text-base lg:text-sm xl:text-base 2xl:text-base rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.email ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">{errors.email.message}</p>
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
                      className={`w-full px-4 py-2.5 lg:px-3 lg:py-2 xl:px-4 xl:py-2.5 2xl:px-5 2xl:py-3 text-base lg:text-sm xl:text-base 2xl:text-base rounded-lg border focus:outline-none focus:border-purple-500 transition-colors duration-300 ${errors.password ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500/50' : 'bg-gray-50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500/50'}`}
                    />
                    {errors.password && (
                      <p className="text-red-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">{errors.password.message}</p>
                    )}
                    {passwordValue && passwordValue.length > 0 && passwordValue.length < 6 && (
                      <p className="text-yellow-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">
                        {6 - passwordValue.length} more character(s) needed
                      </p>
                    )}
                    {passwordValue && passwordValue.length >= 6 && !errors.password && (
                      <p className="text-green-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">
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
                          className={`w-4 h-4 lg:w-4 lg:h-4 xl:w-4 xl:h-4 2xl:w-5 2xl:h-5 rounded border focus:ring-purple-500 transition-colors duration-300 ${errors.agreeToTerms ? 'border-red-500' : isDark ? 'border-gray-600' : 'border-gray-300'} ${isDark ? 'bg-gray-700 text-purple-500' : 'bg-white text-purple-600'}`}
                        />
                        <span className={`text-sm lg:text-xs xl:text-sm 2xl:text-sm transition-colors duration-300 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          I agree to the{' '}
                          <span className="text-purple-500 hover:text-purple-600 transition-colors font-medium">Terms & Conditions</span>
                        </span>
                      </label>
                      {errors.agreeToTerms && (
                        <p className="text-red-500 text-xs lg:text-xs xl:text-sm 2xl:text-sm mt-1">{errors.agreeToTerms.message}</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || (isSignUp && !isValid)}
                    className={`w-full py-2.5 lg:py-2.5 xl:py-3 2xl:py-4 rounded-lg font-medium text-base lg:text-base xl:text-lg 2xl:text-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                      loading || (isSignUp && !isValid) 
                        ? 'opacity-50 cursor-not-allowed bg-gradient-to-r from-purple-400 to-purple-500 text-white' 
                        : 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white'
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 lg:w-4 lg:h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Please wait...
                      </span>
                    ) : (
                      isSignUp ? 'Create account' : 'Log in'
                    )}
                  </button>
                </form>

                <div className="relative my-3 lg:my-3 xl:my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className={`w-full border-t transition-colors duration-300 ${isDark ? 'border-gray-600' : 'border-gray-300'}`}></div>
                  </div>
                  <div className="relative flex justify-center text-sm lg:text-sm xl:text-sm 2xl:text-base">
                    <span className={`px-3 lg:px-4 xl:px-4 transition-colors duration-300 ${isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'}`}>
                      or {isSignUp ? 'register' : 'login'} with
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:gap-3 xl:gap-4">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 lg:py-2.5 xl:py-3 2xl:py-4 rounded-lg border text-sm lg:text-sm xl:text-base 2xl:text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
                  >
                    <svg className="w-4 h-4 lg:w-4 lg:h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6" viewBox="0 0 24 24">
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
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 lg:py-2.5 xl:py-3 2xl:py-4 rounded-lg border text-sm lg:text-sm xl:text-base 2xl:text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] ${isDark ? 'bg-gray-700 hover:bg-gray-600 text-white border-gray-600' : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 shadow-sm hover:shadow'}`}
                  >
                    <svg className="w-4 h-4 lg:w-4 lg:h-4 xl:w-5 xl:h-5 2xl:w-6 2xl:h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    Apple
                  </button>
                </div>

                {/* ADDED: For Login mode: Move "Don't have an account? Sign up" under the Google/Apple buttons */}
                {!isSignUp && (
                  <div className="text-center mt-4 lg:mt-4 xl:mt-5">
                    <p className={`text-sm lg:text-sm xl:text-sm 2xl:text-base transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Don't have an account?{' '}
                      <button
                        onClick={switchMode}
                        className="text-purple-500 hover:text-purple-600 hover:underline transition-colors font-medium"
                      >
                        Sign up
                      </button>
                    </p>
                  </div>
                )}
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