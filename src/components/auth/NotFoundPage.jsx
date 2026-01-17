import React from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from '../theme/ThemeProvider';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4">404</h1>
        <p className="text-xl mb-8">Page not found</p>
        <button 
          onClick={() => navigate("/dashboard")}
          className="px-6 py-3 bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors text-white"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;