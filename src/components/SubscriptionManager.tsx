
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Subscription } from '../types';
import { Icons, CURRENCY } from '../constants';

interface SubscriptionManagerProps {
  subs: Subscription[];
  onAdd: (sub: Omit<Subscription, 'id'>) => void;
  onDelete: (id: string) => void;
}

const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({ subs, onAdd, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [day, setDay] = useState('1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && amount) {
      onAdd({ name, amount: parseFloat(amount), dueDate: parseInt(day) });
      setName(''); setAmount(''); setIsAdding(false);
    }
  };

  const totalMonthly = subs.reduce((acc, s) => acc + s.amount, 0);

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest">Subscriptions</h3>
          <p className="text-[10px] text-slate-400 font-bold mt-1">Total: {CURRENCY}{totalMonthly.toLocaleString()}/mo</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)} 
          className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl"
        >
          {isAdding ? "✕" : <Icons.Plus className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit} 
            className="mb-8 space-y-4 overflow-hidden bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl"
          >
            <input 
              type="text" placeholder="Service Name (e.g. Spotify)" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 rounded-xl font-bold outline-none dark:text-white border-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input 
                type="number" placeholder="Cost ₹" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 rounded-xl font-bold outline-none dark:text-white border-none"
              />
              <input 
                type="number" min="1" max="31" placeholder="Day" value={day} onChange={(e) => setDay(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 rounded-xl font-bold outline-none dark:text-white border-none"
              />
            </div>
            <button type="submit" className="w-full py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl">Add Auto-Pay</button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {subs.length === 0 ? (
          <p className="text-slate-400 text-[10px] text-center font-bold uppercase py-4">No Subscriptions Tracked</p>
        ) : (
          subs.map(sub => (
            <div key={sub.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                  <span className="font-black text-xs">{sub.dueDate}</span>
                </div>
                <div>
                  <p className="text-sm font-black text-slate-800 dark:text-white">{sub.name}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Renews every month</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-black text-indigo-600">{CURRENCY}{sub.amount}</span>
                <button onClick={() => onDelete(sub.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all">
                  <Icons.Trash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SubscriptionManager;
