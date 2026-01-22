
import React, { useMemo, useState } from 'react';
import { Transaction, Budget, Category } from '../types';
import { CATEGORY_COLORS, CATEGORIES, Icons, CURRENCY } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface BudgetAlertsProps {
  transactions: Transaction[];
  budgets: Budget[];
  overallLimit: number;
  onSetBudget: (budget: Budget) => void;
  onRemoveBudget: (category: Category) => void;
  onSetOverallLimit: (limit: number) => void;
}

const BudgetAlerts: React.FC<BudgetAlertsProps> = ({ transactions, budgets, overallLimit, onSetBudget, onRemoveBudget, onSetOverallLimit }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newCat, setNewCat] = useState<Category>('Food');
  const [newLimit, setNewLimit] = useState('');

  const currentMonthExpenses = useMemo(() => {
    const currentMonth = new Date().toISOString().substring(0, 7);
    const data: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth)).forEach(t => { 
      data[t.category] = (data[t.category] || 0) + t.amount; 
    });
    return data;
  }, [transactions]);

  const totalMonthlySpent = useMemo(() => Object.values(currentMonthExpenses).reduce((acc, val) => acc + val, 0), [currentMonthExpenses]);
  
  const budgetStatuses = useMemo(() => budgets.map(b => {
    const spent = currentMonthExpenses[b.category] || 0;
    const percent = (spent / b.limit) * 100;
    return { ...b, spent, percent };
  }), [budgets, currentMonthExpenses]);

  const overallPercent = overallLimit > 0 ? (totalMonthlySpent / overallLimit) * 100 : 0;

  const handleAddBudget = () => {
    const limitVal = parseFloat(newLimit);
    if (!isNaN(limitVal) && limitVal > 0) {
      onSetBudget({ category: newCat, limit: limitVal });
      setIsAdding(false);
      setNewLimit('');
    } else {
      alert("Please enter a valid amount greater than 0");
    }
  };

  const handleUpdateGlobalBudget = () => {
    const l = prompt("Enter Monthly Spending Limit (₹):", overallLimit.toString()); 
    if (l !== null) {
      const parsed = parseFloat(l);
      if (!isNaN(parsed)) {
        onSetOverallLimit(parsed);
      } else {
        alert("Invalid amount entered");
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Global Budget Card */}
      <motion.div 
        layout
        className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden"
      >
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Global Watch</h3>
          <button 
            onClick={handleUpdateGlobalBudget} 
            className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-2xl hover:rotate-90 transition-all duration-500"
          >
            <Icons.Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest">
            <span>Utilization</span>
            <span className={totalMonthlySpent > overallLimit ? 'text-rose-500' : 'text-slate-800 dark:text-white'}>
              {CURRENCY}{totalMonthlySpent.toLocaleString('en-IN')} / {CURRENCY}{overallLimit.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-1">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: `${Math.min(overallPercent, 100)}%` }} 
              transition={{ duration: 1, type: 'spring' }}
              className={`h-full rounded-full ${overallPercent > 100 ? 'bg-rose-500' : 'bg-indigo-600'}`} 
            />
          </div>
          {overallLimit > 0 && totalMonthlySpent > overallLimit && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/40 rounded-xl">
              <p className="text-[10px] text-rose-500 font-bold uppercase text-center tracking-widest">
                ⚠️ Budget Breached by {CURRENCY}{(totalMonthlySpent - overallLimit).toLocaleString()}
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Sector Limits Card */}
      <motion.div 
        layout
        className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800"
      >
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Sector Limits</h3>
          <button 
            onClick={() => setIsAdding(!isAdding)} 
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isAdding ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}
          >
            {isAdding ? "Close" : "+ New Sector"}
          </button>
        </div>

        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} 
              animate={{ height: 'auto', opacity: 1 }} 
              exit={{ height: 0, opacity: 0 }}
              className="mb-8 space-y-4 overflow-hidden bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[1.5rem]"
            >
              <div className="space-y-4">
                <select 
                  value={newCat} 
                  onChange={(e) => setNewCat(e.target.value as Category)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-xl font-bold dark:text-white outline-none"
                >
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY}</span>
                  <input 
                    type="number" 
                    placeholder="Limit Amount" 
                    value={newLimit}
                    onChange={(e) => setNewLimit(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-xl font-bold dark:text-white outline-none"
                  />
                </div>
              </div>
              <button 
                onClick={handleAddBudget}
                className="w-full py-4 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                Apply Limit
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          {budgetStatuses.length === 0 ? (
            <div className="py-8 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl">
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">No Sector Targets</p>
            </div>
          ) : (
            budgetStatuses.map(b => (
              <motion.div layout key={b.category} className="group relative">
                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[b.category] }} />
                    <span>{b.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={b.spent > b.limit ? 'text-rose-500 font-black' : 'text-slate-800 dark:text-white'}>
                      {CURRENCY}{b.spent.toLocaleString()} / {CURRENCY}{b.limit.toLocaleString()}
                    </span>
                    <button 
                      onClick={() => onRemoveBudget(b.category)}
                      className="text-slate-300 hover:text-rose-500 transition-all p-1"
                      title="Remove Target"
                    >
                      <Icons.Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${Math.min(b.percent, 100)}%` }} 
                    className="h-full rounded-full" 
                    style={{ backgroundColor: CATEGORY_COLORS[b.category] }} 
                  />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default BudgetAlerts;
