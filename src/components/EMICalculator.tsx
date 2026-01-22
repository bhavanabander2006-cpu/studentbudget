
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Icons, CURRENCY } from '../constants';

const EMICalculator: React.FC = () => {
  const [loanAmount, setLoanAmount] = useState<number>(50000);
  const [interestRate, setInterestRate] = useState<number>(9.5);
  const [tenure, setTenure] = useState<number>(24);
  const [emi, setEmi] = useState<number>(0);
  const [totalInterest, setTotalInterest] = useState<number>(0);

  useEffect(() => {
    const r = interestRate / 12 / 100;
    const n = tenure;
    if (r === 0) {
      setEmi(loanAmount / n);
      setTotalInterest(0);
    } else {
      const emiCalc = (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      setEmi(emiCalc);
      setTotalInterest((emiCalc * n) - loanAmount);
    }
  }, [loanAmount, interestRate, tenure]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 max-w-4xl mx-auto overflow-hidden relative"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full -mr-20 -mt-20" />
      
      <div className="text-center mb-12 relative z-10">
        <div className="inline-flex p-4 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 rounded-3xl mb-4">
          <Icons.Calculator className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">EMI Planner</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Plan your education or gadget loans in {CURRENCY}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="space-y-10">
          <div>
            <label className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
              <span>Principal Amount</span>
              <span className="text-indigo-600">{CURRENCY}{loanAmount.toLocaleString('en-IN')}</span>
            </label>
            <div className="space-y-6">
              <div className="relative">
                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY}</span>
                 <input 
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full pl-10 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none dark:text-white font-black text-lg"
                />
              </div>
              <input 
                type="range" min="1000" max="5000000" step="5000"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Interest Rate (%)</label>
              <input 
                type="number"
                value={interestRate}
                step="0.1"
                onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value)))}
                className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none dark:text-white font-black"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Tenure (Months)</label>
              <input 
                type="number"
                value={tenure}
                onChange={(e) => setTenure(Math.max(1, Number(e.target.value)))}
                className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none dark:text-white font-black"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <motion.div 
            layout
            className="bg-indigo-600 p-10 rounded-[2.5rem] text-white shadow-3xl shadow-indigo-300 dark:shadow-none overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-2xl rounded-full -mr-10 -mt-10" />
            <span className="text-[10px] uppercase font-black tracking-[0.3em] opacity-80">Monthly EMI</span>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-2xl font-bold">{CURRENCY}</span>
              <p className="text-5xl font-black tracking-tighter">{emi.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-[2rem] border border-emerald-100 dark:border-emerald-800/20">
              <span className="text-[10px] uppercase font-black text-emerald-600/80 dark:text-emerald-400 tracking-widest">Total Interest</span>
              <p className="text-xl font-black text-emerald-800 dark:text-emerald-300 mt-2">{CURRENCY}{totalInterest.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-black text-slate-500 dark:text-slate-400 tracking-widest">Payable Total</span>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-2">{CURRENCY}{(loanAmount + totalInterest).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EMICalculator;
