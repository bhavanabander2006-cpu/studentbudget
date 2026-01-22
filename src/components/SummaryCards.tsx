
import React from 'react';
import { motion } from 'framer-motion';
import { Summary } from '../types';
import { Icons, CURRENCY } from '../constants';

interface SummaryCardsProps {
  summary: Summary;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  const cards = [
    { title: 'Income', value: summary.totalIncome, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/10', icon: <Icons.TrendUp />, isCurrency: true },
    { title: 'Expenses', value: summary.totalExpense, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-900/10', icon: <Icons.TrendDown />, isCurrency: true },
    { title: 'Balance', value: summary.balance, color: summary.balance >= 0 ? 'text-blue-600' : 'text-amber-600', bg: summary.balance >= 0 ? 'bg-blue-50 dark:bg-blue-900/10' : 'bg-amber-50 dark:bg-amber-900/10', icon: <Icons.Chart />, isCurrency: true },
    { title: 'Health Score', value: summary.healthScore, color: summary.healthScore > 70 ? 'text-indigo-600' : 'text-amber-500', bg: 'bg-indigo-50 dark:bg-indigo-900/10', icon: <Icons.Robot />, isCurrency: false },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, idx) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.1, type: 'spring' }}
          className="bg-white dark:bg-slate-900 p-4 lg:p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest">{card.title}</span>
            <div className={`p-2 ${card.bg} ${card.color} rounded-xl`}>
              {card.icon}
            </div>
          </div>
          <span className={`text-xl lg:text-3xl font-black ${card.color} truncate`}>
            {card.isCurrency ? CURRENCY : ''}{card.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}{!card.isCurrency ? '%' : ''}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export default SummaryCards;
