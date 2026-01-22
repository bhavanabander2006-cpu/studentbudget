
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, Budget, Summary, UserProfile, SavingsGoal, Subscription, Category } from './types';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import Visualizations from './components/Visualizations';
import BudgetAlerts from './components/BudgetAlerts';
import EMICalculator from './components/EMICalculator';
import ProfileView from './components/ProfileView';
import SavingsGoals from './components/SavingsGoals';
import BillSplitter from './components/BillSplitter';
import SubscriptionManager from './components/SubscriptionManager';
import Login from './components/Login';
import { Icons, CURRENCY } from './constants';
import { getFinancialAdvice } from './services/geminiService';

type View = 'dashboard' | 'tools' | 'profile';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [view, setView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [overallLimit, setOverallLimit] = useState<number>(15000);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [isAdviceLoading, setIsAdviceLoading] = useState(false);
  const [activeFilterCategory, setActiveFilterCategory] = useState<Category | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Indian Student',
    university: 'IIT Delhi',
    avatar: ''
  });

  // Load Data
  useEffect(() => {
    const savedTransactions = localStorage.getItem('unibudget_transactions');
    const savedBudgets = localStorage.getItem('unibudget_budgets');
    const savedOverall = localStorage.getItem('unibudget_overall_limit');
    const savedProfile = localStorage.getItem('unibudget_profile');
    const savedSavings = localStorage.getItem('unibudget_savings_goals');
    const savedSubs = localStorage.getItem('unibudget_subscriptions');
    const savedAuth = localStorage.getItem('unibudget_auth');
    
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedBudgets) setBudgets(JSON.parse(savedBudgets));
    if (savedOverall) setOverallLimit(parseFloat(savedOverall));
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    if (savedSavings) setSavingsGoals(JSON.parse(savedSavings));
    if (savedSubs) setSubscriptions(JSON.parse(savedSubs));
    if (savedAuth === 'true') setIsLoggedIn(true);
  }, []);

  // Save Data
  useEffect(() => { localStorage.setItem('unibudget_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('unibudget_budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('unibudget_overall_limit', overallLimit.toString()); }, [overallLimit]);
  useEffect(() => { localStorage.setItem('unibudget_profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('unibudget_savings_goals', JSON.stringify(savingsGoals)); }, [savingsGoals]);
  useEffect(() => { localStorage.setItem('unibudget_subscriptions', JSON.stringify(subscriptions)); }, [subscriptions]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.className = next;
    localStorage.setItem('unibudget_theme', next);
  };

  const handleLogin = (email: string) => {
    setIsLoggedIn(true);
    localStorage.setItem('unibudget_auth', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('unibudget_auth');
  };

  const summary: Summary = useMemo(() => {
    const s = transactions.reduce((acc, t) => {
      if (t.type === 'income') {
        acc.totalIncome += t.amount;
        acc.balance += t.amount;
      } else {
        acc.totalExpense += t.amount;
        acc.balance -= t.amount;
      }
      acc.savings = acc.totalIncome - acc.totalExpense;
      return acc;
    }, { totalIncome: 0, totalExpense: 0, balance: 0, savings: 0, healthScore: 0, overallBudget: overallLimit });

    let score = 100;
    if (overallLimit > 0) {
      const budgetUtil = (s.totalExpense / overallLimit) * 100;
      if (budgetUtil > 100) score -= (budgetUtil - 100);
      else if (budgetUtil > 80) score -= 10;
    }
    const savingsRatio = s.totalIncome > 0 ? (s.savings / s.totalIncome) * 100 : 0;
    if (savingsRatio < 10) score -= 20;
    else if (savingsRatio > 30) score += 10;
    
    s.healthScore = Math.min(Math.max(score, 0), 100);
    return s;
  }, [transactions, overallLimit]);

  const handleAddTransaction = (tData: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = { ...tData, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const handleUpdateTransaction = (updated: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    if (window.confirm("Delete this entry?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      if (editingTransaction?.id === id) setEditingTransaction(null);
    }
  };

  const handleAddSub = (sub: Omit<Subscription, 'id'>) => {
    setSubscriptions([...subscriptions, { ...sub, id: Date.now().toString() }]);
  };

  const handleDeleteSub = (id: string) => {
    setSubscriptions(subscriptions.filter(s => s.id !== id));
  };

  const fetchAdvice = async () => {
    setIsAdviceLoading(true);
    const result = await getFinancialAdvice(transactions, budgets);
    setAdvice(result);
    setIsAdviceLoading(false);
  };

  const filteredTransactions = useMemo(() => {
    if (!activeFilterCategory) return transactions;
    return transactions.filter(t => t.category === activeFilterCategory);
  }, [transactions, activeFilterCategory]);

  if (!isLoggedIn) return <Login onLogin={handleLogin} />;

  return (
    <div className="min-h-screen pb-32 dark:bg-slate-950 transition-all duration-700 font-sans selection:bg-indigo-100">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-rose-500/10 blur-[150px] rounded-full" />
      </div>

      <header className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border-b border-slate-200/50 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setView('dashboard')}>
            <motion.div whileHover={{ rotate: 15, scale: 1.1 }} className="w-12 h-12 gradient-indigo rounded-2xl flex items-center justify-center text-white shadow-xl">
              <Icons.Calculator className="w-7 h-7" />
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">UniBudget <span className="text-indigo-600">Pro</span></h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Student Wealth Hub</p>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
            {(['dashboard', 'tools', 'profile'] as View[]).map((v) => (
              <button 
                key={v}
                onClick={() => setView(v)}
                className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${view === v ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-xl' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
              >
                {v}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:rotate-12 transition-all">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button 
              onClick={fetchAdvice}
              disabled={isAdviceLoading}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-xl shadow-indigo-200 dark:shadow-none"
            >
              {isAdviceLoading ? 'Thinking...' : 'AI Advisor'}
            </button>
            <div className="w-12 h-12 rounded-2xl border-2 border-indigo-100 dark:border-slate-700 overflow-hidden cursor-pointer hover:border-indigo-600 transition-all bg-slate-100 group" onClick={() => setView('profile')}>
              <img src={profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-12">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div key="dash" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="space-y-12">
              <SummaryCards summary={summary} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4 space-y-10">
                  <TransactionForm onAdd={handleAddTransaction} onUpdate={handleUpdateTransaction} editTransaction={editingTransaction} onCancelEdit={() => setEditingTransaction(null)} />
                  <BudgetAlerts transactions={transactions} budgets={budgets} overallLimit={overallLimit} 
                    onSetBudget={(b) => setBudgets(prev => {
                      const idx = prev.findIndex(item => item.category === b.category);
                      if(idx > -1) { const next = [...prev]; next[idx] = b; return next; }
                      return [...prev, b];
                    })} 
                    onRemoveBudget={(cat) => setBudgets(prev => prev.filter(b => b.category !== cat))}
                    onSetOverallLimit={(l) => setOverallLimit(l)} 
                  />
                  <SubscriptionManager subs={subscriptions} onAdd={handleAddSub} onDelete={handleDeleteSub} />
                </div>
                
                <div className="lg:col-span-8 space-y-10">
                  <Visualizations 
                    transactions={transactions} 
                    activeCategory={activeFilterCategory}
                    onCategoryClick={(cat) => setActiveFilterCategory(cat === activeFilterCategory ? null : cat)}
                  />
                  
                  <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                    <div className="p-10 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <h3 className="font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] text-xs">Transaction Ledger</h3>
                        {activeFilterCategory && (
                          <motion.span 
                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                            className="text-[9px] px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-lg font-black uppercase flex items-center gap-2"
                          >
                            Filter: {activeFilterCategory}
                            <button onClick={() => setActiveFilterCategory(null)} className="hover:text-rose-500">✕</button>
                          </motion.span>
                        )}
                      </div>
                      <button onClick={() => {
                        const csvContent = "data:text/csv;charset=utf-8," + "Date,Description,Category,Amount,Type\n" + transactions.map(t => `${t.date},${t.description},${t.category},${t.amount},${t.type}`).join("\n");
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", "unibudget_report.csv");
                        document.body.appendChild(link);
                        link.click();
                      }} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest border border-indigo-100 dark:border-indigo-900/40 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-all">Export CSV</button>
                    </div>
                    <div className="divide-y divide-slate-50 dark:divide-slate-800 max-h-[800px] overflow-y-auto">
                      {filteredTransactions.length === 0 ? (
                        <div className="p-32 text-center text-slate-400 font-bold italic text-sm">No transactions found for this filter.</div>
                      ) : (
                        filteredTransactions.map((t) => (
                          <div key={t.id} className="p-8 flex items-center justify-between group">
                            <div className="flex items-center gap-6">
                              <div className={`w-14 h-14 flex items-center justify-center rounded-2xl ${t.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'bg-rose-50 dark:bg-rose-900/20 text-rose-600'}`}>
                                {t.type === 'income' ? <Icons.TrendUp className="w-6 h-6" /> : <Icons.TrendDown className="w-6 h-6" />}
                              </div>
                              <div>
                                <p className="text-base font-black text-slate-800 dark:text-white">{t.description}</p>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.category} • {t.date}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <span className={`text-lg font-black ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-800 dark:text-slate-200'}`}>
                                {t.type === 'income' ? '+' : '-'}{CURRENCY}{t.amount.toLocaleString()}
                              </span>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => setEditingTransaction(t)} className="p-2 text-slate-400 hover:text-indigo-600"><Icons.Settings className="w-4 h-4" /></button>
                                <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-slate-400 hover:text-rose-600"><Icons.Trash className="w-4 h-4" /></button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'tools' && (
            <motion.div key="tools" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <BillSplitter />
                <div className="space-y-10">
                  <EMICalculator />
                  <SavingsGoals goals={savingsGoals} onAdd={(g) => setSavingsGoals([...savingsGoals, {...g, id: Date.now().toString()}])} onUpdate={(id, c) => setSavingsGoals(savingsGoals.map(g => g.id === id ? {...g, current: c} : g))} onDelete={(id) => setSavingsGoals(savingsGoals.filter(g => g.id !== id))} />
                </div>
              </div>
            </motion.div>
          )}

          {view === 'profile' && (
            <motion.div key="prof" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
              <ProfileView profile={profile} onUpdate={(p) => { setProfile(p); setView('dashboard'); }} />
              <div className="max-w-lg mx-auto mt-12">
                <button onClick={handleLogout} className="w-full py-5 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 font-black rounded-3xl border-2 border-rose-100 dark:border-rose-900/20 hover:bg-rose-600 hover:text-white transition-all">LOG OUT</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-3xl border border-white/20 dark:border-slate-800 shadow-2xl px-10 py-6 rounded-[3rem] flex items-center gap-16 z-50">
        {(['dashboard', 'tools', 'profile'] as View[]).map((v) => (
          <button 
            key={v}
            onClick={() => setView(v)} 
            className={`relative group transition-all ${view === v ? 'text-indigo-600 scale-125' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
          >
            {v === 'dashboard' && <Icons.Chart className="w-7 h-7" />}
            {v === 'tools' && <Icons.Calculator className="w-7 h-7" />}
            {v === 'profile' && <Icons.User className="w-7 h-7" />}
            {view === v && <motion.div layoutId="nav-dot" className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-600 rounded-full" />}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
