
import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Sector } from 'recharts';
import { Transaction, Category } from '../types';
import { CATEGORY_COLORS, CURRENCY } from '../constants';
import { motion } from 'framer-motion';

interface VisualizationsProps {
  transactions: Transaction[];
  activeCategory: Category | null;
  onCategoryClick: (cat: Category) => void;
}

const Visualizations: React.FC<VisualizationsProps> = ({ transactions, activeCategory, onCategoryClick }) => {
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  const expenseByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { data[t.category] = (data[t.category] || 0) + t.amount; });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const monthlyHistory = useMemo(() => {
    const data: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(t => {
      const month = t.date.substring(0, 7);
      if (!data[month]) data[month] = { income: 0, expense: 0 };
      if (t.type === 'income') data[month].income += t.amount;
      else data[month].expense += t.amount;
    });
    return Object.entries(data).sort(([a], [b]) => a.localeCompare(b)).map(([name, { income, expense }]) => ({ name, income, expense })).slice(-6);
  }, [transactions]);

  const formatCurrency = (val: number) => `${CURRENCY}${val.toLocaleString('en-IN')}`;

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          stroke="#fff"
          strokeWidth={2}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 12}
          outerRadius={outerRadius + 15}
          fill={fill}
        />
      </g>
    );
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{payload[0].name}</p>
          <p className="text-sm font-black text-slate-800 dark:text-white">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
      {/* Spending Distribution Pie Chart */}
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Spending Profile</h3>
            <p className="text-[10px] text-slate-300 font-bold mt-1">Tap segments to filter ledger</p>
          </div>
          {activeCategory && (
            <button 
              onClick={() => onCategoryClick(activeCategory)}
              className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:underline"
            >
              Clear Filter
            </button>
          )}
        </div>
        <div className="h-72 cursor-pointer">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                data={expenseByCategory} 
                cx="50%" cy="50%" 
                innerRadius={70} 
                outerRadius={100} 
                paddingAngle={8} 
                dataKey="value" 
                stroke="none"
                activeShape={renderActiveShape}
                // Fix for TypeScript error where activeIndex might not be recognized in PieProps
                {...({ activeIndex: activePieIndex ?? undefined } as any)}
                onMouseEnter={(_, index) => setActivePieIndex(index)}
                onMouseLeave={() => setActivePieIndex(null)}
                onClick={(data) => onCategoryClick(data.name as Category)}
              >
                {expenseByCategory.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={CATEGORY_COLORS[entry.name as Category] || '#ccc'}
                    opacity={activeCategory && activeCategory !== entry.name ? 0.3 : 1}
                    className="transition-opacity duration-300"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-y-4 mt-8">
          {expenseByCategory.slice(0, 8).map((item) => (
            <button 
              key={item.name} 
              onClick={() => onCategoryClick(item.name as Category)}
              className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-wider transition-all hover:scale-105 text-left ${activeCategory === item.name ? 'text-indigo-600' : 'text-slate-500 dark:text-slate-400 opacity-70 hover:opacity-100'}`}
            >
              <div 
                className={`w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform ${activeCategory === item.name ? 'scale-125 ring-4 ring-indigo-500/10' : ''}`} 
                style={{ backgroundColor: CATEGORY_COLORS[item.name as Category] }} 
              />
              <span className="truncate">{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cashflow Bar Chart */}
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-10">Financial Momentum</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyHistory}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:opacity-5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 900 }} tickFormatter={(val) => `₹${val/1000}k`} />
              <Tooltip 
                cursor={{ fill: '#f1f5f9', opacity: 0.5, radius: 12 }} 
                content={<CustomTooltip />}
              />
              <Bar 
                dataKey="income" 
                fill="#10b981" 
                radius={[12, 12, 12, 12]} 
                barSize={14} 
                name="Credit"
                activeBar={{ fill: '#059669', stroke: '#10b981', strokeWidth: 2 }}
              />
              <Bar 
                dataKey="expense" 
                fill="#f43f5e" 
                radius={[12, 12, 12, 12]} 
                barSize={14} 
                name="Debit"
                activeBar={{ fill: '#e11d48', stroke: '#f43f5e', strokeWidth: 2 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-6 mt-6 justify-center">
           <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Inflow</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Outflow</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Visualizations;
