
import React, { useState, useEffect } from 'react';
import { Transaction, Category, TransactionType } from '../types';
import { CATEGORIES, Icons, CURRENCY } from '../constants';
import { motion } from 'framer-motion';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdate: (transaction: Transaction) => void;
  onCancelEdit: () => void;
  editTransaction: Transaction | null;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, onUpdate, onCancelEdit, editTransaction }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [type, setType] = useState<TransactionType>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (editTransaction) {
      setDescription(editTransaction.description);
      setAmount(editTransaction.amount.toString());
      setCategory(editTransaction.category);
      setType(editTransaction.type);
      setDate(editTransaction.date);
    } else { resetForm(); }
  }, [editTransaction]);

  const resetForm = () => {
    setDescription(''); setAmount(''); setCategory('Food'); setType('expense');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    const data = { description, amount: parseFloat(amount), category, type, date };
    if (editTransaction) { onUpdate({ ...data, id: editTransaction.id }); } else { onAdd(data); }
    resetForm();
  };

  return (
    <div className={`bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border transition-all duration-500 ${editTransaction ? 'border-indigo-400 ring-4 ring-indigo-500/10' : 'border-slate-100 dark:border-slate-800'}`} id="transaction-form">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] flex items-center gap-2">
          {editTransaction ? '✏️ Edit Transaction' : '✨ New Transaction'}
        </h3>
        {editTransaction && <button onClick={onCancelEdit} className="text-[10px] font-black uppercase text-rose-500 hover:scale-105 transition-transform tracking-widest">Cancel</button>}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
          <button type="button" onClick={() => setType('expense')} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${type === 'expense' ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-sm' : 'text-slate-500'}`}>Expense</button>
          <button type="button" onClick={() => setType('income')} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${type === 'income' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}>Income</button>
        </div>

        <div className="space-y-4">
          <div className="relative group">
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl outline-none text-sm font-bold dark:text-white placeholder-slate-400 transition-all" placeholder="What was this for?" required />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY}</span>
              <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full pl-10 pr-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl outline-none text-sm font-bold dark:text-white" placeholder="0.00" required />
            </div>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl outline-none text-xs font-bold dark:text-white" required />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl outline-none text-sm font-bold dark:text-white appearance-none cursor-pointer">
            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className={`w-full py-5 rounded-[1.5rem] text-white font-black uppercase tracking-widest text-xs shadow-2xl transition-all ${editTransaction ? 'bg-amber-500 shadow-amber-200 dark:shadow-none' : 'bg-indigo-600 shadow-indigo-300 dark:shadow-none'}`}>
          {editTransaction ? 'Update Entry' : 'Log Transaction'}
        </motion.button>
      </form>
    </div>
  );
};

export default TransactionForm;
