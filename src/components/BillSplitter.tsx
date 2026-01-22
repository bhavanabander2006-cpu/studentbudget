
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Icons, CURRENCY } from '../constants';

const BillSplitter: React.FC = () => {
  const [total, setTotal] = useState<string>('');
  const [people, setPeople] = useState<number>(2);
  const [tip, setTip] = useState<number>(0);

  const perPerson = total ? (parseFloat(total) * (1 + tip / 100)) / people : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 rounded-2xl">
          <Icons.User className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white">Smart Splitter</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Divide Shared Costs</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Bill Amount ({CURRENCY})</label>
          <input 
            type="number" 
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black text-xl dark:text-white border-2 border-transparent focus:border-indigo-500/20"
            placeholder="0.00"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Friends</label>
            <input 
              type="number" 
              min="1"
              value={people}
              onChange={(e) => setPeople(parseInt(e.target.value) || 1)}
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Tip % (Optional)</label>
            <input 
              type="number" 
              value={tip}
              onChange={(e) => setTip(parseFloat(e.target.value) || 0)}
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl outline-none font-black dark:text-white"
            />
          </div>
        </div>

        <motion.div 
          layout
          className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl mt-4"
        >
          <span className="text-[10px] uppercase font-black tracking-widest opacity-70">Each Person Pays</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-xl font-bold">{CURRENCY}</span>
            <p className="text-4xl font-black">{perPerson.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          </div>
        </motion.div>

        <button 
          onClick={() => {
            const text = `Hey! Your share for the bill is ${CURRENCY}${perPerson.toFixed(2)}. Please pay up! via UniBudget Pro`;
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
          }}
          className="w-full py-4 bg-emerald-500 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-emerald-100 dark:shadow-none hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
        >
          Share share on WhatsApp
        </button>
      </div>
    </motion.div>
  );
};

export default BillSplitter;
