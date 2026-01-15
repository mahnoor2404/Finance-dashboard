import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilter, resetFilters } from '../../store/slices/uiSlice';
import { Search, Filter, Download, Undo2, Redo2 } from 'lucide-react';

const Filters = ({ isDark }) => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.finance.categories);
  const filters = useSelector((state) => state.ui.filters);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(setFilter({ searchQuery: search }));
    }, 300);
    
    return () => clearTimeout(timer);
  }, [search, dispatch]);
  
  const handleExportCSV = () => {
    const transactions = useSelector((state) => state.finance.transactions);
    const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.date,
        `"${t.description}"`,
        t.category,
        t.amount,
        t.type
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
  };

  return (
    <div className={`rounded-xl p-6 mb-6 ${isDark ? "bg-gray-800" : "bg-white shadow"}`}>
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isDark ? "text-gray-400" : "text-gray-500"}`} size={20} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900"}`}
          />
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}
          >
            <Filter size={20} />
            <span className="hidden sm:inline">Filters</span>
          </button>
          
          <button
            onClick={handleExportCSV}
            className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}
          >
            <Download size={20} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          
          <button
            onClick={() => dispatch({ type: 'finance/undo' })}
            className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}
          >
            <Undo2 size={20} />
            <span className="hidden sm:inline">Undo</span>
          </button>
          
          <button
            onClick={() => dispatch({ type: 'finance/redo' })}
            className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${isDark ? "bg-gray-700 hover:bg-gray-600" : "bg-gray-200 hover:bg-gray-300"}`}
          >
            <Redo2 size={20} />
            <span className="hidden sm:inline">Redo</span>
          </button>
        </div>
      </div>
      
      {showFilters && (
        <div className={`mt-4 p-4 rounded-lg ${isDark ? "bg-gray-700/50" : "bg-gray-100"}`}>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-semibold">Advanced Filters</h4>
            <button
              onClick={() => dispatch(resetFilters())}
              className="text-sm text-purple-500 hover:text-purple-400"
            >
              Clear All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`block text-sm mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Category</label>
              <select
                value={filters.category}
                onChange={(e) => dispatch(setFilter({ category: e.target.value }))}
                className={`w-full rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900"}`}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className={`block text-sm mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>Start Date</label>
              <input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => dispatch(setFilter({ startDate: e.target.value || null }))}
                className={`w-full rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900"}`}
              />
            </div>
            
            <div>
              <label className={`block text-sm mb-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}>End Date</label>
              <input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => dispatch(setFilter({ endDate: e.target.value || null }))}
                className={`w-full rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 ${isDark ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-900"}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Filters;