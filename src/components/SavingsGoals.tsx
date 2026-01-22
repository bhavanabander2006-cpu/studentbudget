
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SavingsGoal } from '../types';
import { Icons, CURRENCY } from '../constants';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAdd: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdate: (id: string, current: number) => void;
  onDelete: (id: string) => void;
}

const SavingsGoals: React.FC<SavingsGoalsProps> = ({ goals, onAdd, onUpdate, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFloat(target);
    if (name && !isNaN(targetVal) && targetVal > 0) {
      onAdd({ name, target: targetVal, current: 0 });
      setName(''); setTarget(''); setIsAdding(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Savings Vault</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)} 
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isAdding ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}
        >
          {isAdding ? "Cancel" : "+ New Goal"}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit} 
            className="mb-8 space-y-4 overflow-hidden bg-emerald-50/50 dark:bg-emerald-900/10 p-6 rounded-[1.5rem]"
          >
            <input 
              type="text" placeholder="Goal Name (e.g. New iPad)" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full px-5 py-3 bg-white dark:bg-slate-800 rounded-xl font-bold outline-none dark:text-white border-none"
            />
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY}</span>
              <input 
                type="number" placeholder="Target Amount" value={target} onChange={(e) => setTarget(e.target.value)}
                className="w-full pl-10 pr-5 py-3 bg-white dark:bg-slate-800 rounded-xl font-bold outline-none dark:text-white border-none"
              />
            </div>
            <button type="submit" className="w-full py-4 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-100 dark:shadow-none">Initialize Goal</button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-8">
        {goals.length === 0 ? (
          <div className="py-8 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl">
             <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">No Active Savings</p>
          </div>
        ) : (
          goals.map(goal => {
            const percent = (goal.current / goal.target) * 100;
            return (
              <motion.div layout key={goal.id} className="group p-1">
                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
                  <span>{goal.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-800 dark:text-white">{CURRENCY}{goal.current.toLocaleString()} / {CURRENCY}{goal.target.toLocaleString()}</span>
                    <button onClick={() => onDelete(goal.id)} className="text-slate-300 hover:text-rose-500 transition-colors"><Icons.Trash className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4 p-0.5">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${Math.min(percent, 100)}%` }} 
                    className={`h-full rounded-full ${percent >= 100 ? 'bg-emerald-500' : 'bg-emerald-400'}`} 
                  />
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      const amount = prompt(`Add amount to ${goal.name} (₹):`);
                      if(amount && !isNaN(parseFloat(amount))) onUpdate(goal.id, goal.current + parseFloat(amount));
                    }}
                    className="flex-1 py-3 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 dark:shadow-none"
                  >
                    Deposit
                  </button>
                  <button 
                    onClick={() => {
                      const amount = prompt(`Withdraw from ${goal.name} (₹):`);
                      if(amount && !isNaN(parseFloat(amount))) onUpdate(goal.id, Math.max(0, goal.current - parseFloat(amount)));
                    }}
                    className="px-5 py-3 bg-slate-50 dark:bg-slate-800 text-slate-400 text-[9px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    Redeem
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SavingsGoals;
