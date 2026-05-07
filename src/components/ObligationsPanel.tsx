import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Check, Calendar, Trash2, X, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { THEMES } from '../constants';
import { i18n } from '../lib/i18n';
import { ThemeColor, Obligation, BudgetLimits, LanguageCode } from '../lib/types';

export function ObligationsPanel({ 
  theme, 
  obligations, 
  onChange,
  currency,
  limits,
  onLimitsChange,
  onClose,
  language = 'ar',
  key
}: { 
  theme: ThemeColor, 
  obligations: Obligation[], 
  onChange: (obs: Obligation[]) => void,
  currency: string,
  limits: BudgetLimits,
  onLimitsChange: (limits: BudgetLimits) => void,
  onClose: () => void,
  language?: LanguageCode,
  key?: React.Key
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [payDay, setPayDay] = useState('');
  
  const [enableLimits, setEnableLimits] = useState(!!limits.monthly || !!limits.weekly);
  const [monthlyLimit, setMonthlyLimit] = useState(limits.monthly?.toString() || '');
  const [weeklyLimit, setWeeklyLimit] = useState(limits.weekly?.toString() || '');

  const t = THEMES[theme];
  const txt = i18n[language];

  const add = () => {
    if(!name || !amount || !payDay) return;
    onChange([...obligations, {
      id: crypto.randomUUID(),
      name,
      amount: parseFloat(amount),
      payDay: parseInt(payDay),
      isPaid: false
    }]);
    setName(''); setAmount(''); setPayDay('');
    setShowAddForm(false);
  };

  const remove = (id: string) => {
    onChange(obligations.filter(o => o.id !== id));
  };

  const toggle = (id: string) => {
    onChange(obligations.map(o => o.id === id ? { ...o, isPaid: !o.isPaid } : o));
  };

  const handleSaveLimits = () => {
    if (!enableLimits) {
      onLimitsChange({ monthly: null, weekly: null });
      setMonthlyLimit('');
      setWeeklyLimit('');
    } else {
      onLimitsChange({ 
        monthly: monthlyLimit ? parseInt(monthlyLimit) : null, 
        weekly: weeklyLimit ? parseInt(weeklyLimit) : null 
      });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-6 relative"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
           <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={20} /></button>
           <button onClick={() => setShowAddForm(!showAddForm)} className={cn("px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1 transition-colors", t.soft, t.text)}>
              {txt.addBill} <Plus size={16} />
           </button>
        </div>
        <h3 className="font-bold text-slate-800 text-lg">{txt.obligationsAndBills}</h3>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100"
          >
            <div className="grid grid-cols-12 gap-2">
              <input 
                type="text" 
                placeholder={txt.billName} 
                className="col-span-12 sm:col-span-12 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                value={name} onChange={e => setName(e.target.value)}
              />
              <input 
                type="number" 
                placeholder={`${txt.amount} ${currency}`} 
                className="col-span-6 sm:col-span-6 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                value={amount} onChange={e => setAmount(e.target.value)}
              />
              <input 
                type="number" 
                min="1" max="31"
                placeholder={txt.payDay} 
                className="col-span-6 sm:col-span-6 bg-white border border-slate-200 rounded-xl px-2 py-2 text-sm text-center outline-none focus:ring-2 focus:ring-slate-300"
                value={payDay} onChange={e => setPayDay(e.target.value)}
              />
              <button onClick={add} className={cn("col-span-12 sm:col-span-12 flex items-center justify-center rounded-xl text-white py-2 shadow-sm font-bold mt-2", t.main)}>
                {txt.save}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Budget Limits Dashed Container */}
      <div className={cn("border-2 border-dashed rounded-3xl p-5 mb-8 transition-colors", enableLimits ? t.border : "border-slate-200")}>
          <div className="flex justify-between items-center mb-6">
              <label className="flex items-center cursor-pointer">
                  <div className="relative">
                      <input type="checkbox" className="sr-only" checked={enableLimits} onChange={(e) => setEnableLimits(e.target.checked)} />
                      <div className={cn("block w-12 h-7 rounded-full transition-colors", enableLimits ? t.main : "bg-slate-200")}></div>
                      <div className={cn("absolute top-1 bg-white w-5 h-5 rounded-full transition-all", enableLimits ? "left-1" : "right-1")}></div>
                  </div>
              </label>
              <div className={cn("flex items-center gap-2 font-bold", enableLimits ? t.text : "text-slate-600")}>
                   {txt.budgetLimits} <AlertCircle size={18} />
              </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
              <div>
                  <label className={`text-sm text-slate-400 block mb-2 text-center ${language === 'ar' || language === 'ur' ? 'sm:text-right' : 'sm:text-left'}`}>{txt.monthlyBudget}</label>
                  <div className="relative">
                      <input 
                        type="number" 
                        disabled={!enableLimits}
                        className={cn(`w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 ${language === 'ar' || language === 'ur' ? 'pl-12 text-right' : 'pr-12 text-left'} font-bold outline-none focus:ring-2 transition-all`, enableLimits ? "text-slate-700" : "text-slate-400 opacity-60")} 
                        placeholder="0" 
                        value={monthlyLimit} 
                        onChange={e => setMonthlyLimit(e.target.value)} 
                        dir="ltr" 
                      />
                      <span className={cn(`absolute ${language === 'ar' || language === 'ur' ? 'left-4' : 'right-4'} top-3 text-sm font-medium`, enableLimits ? "text-slate-400" : "text-slate-300 opacity-60")}>{currency}</span>
                  </div>
              </div>
              <div>
                  <label className={`text-sm text-slate-400 block mb-2 text-center ${language === 'ar' || language === 'ur' ? 'sm:text-right' : 'sm:text-left'}`}>{txt.weeklyBudget}</label>
                  <div className="relative">
                      <input 
                        type="number"
                        disabled={!enableLimits}
                        className={cn(`w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 ${language === 'ar' || language === 'ur' ? 'pl-12 text-right' : 'pr-12 text-left'} font-bold outline-none focus:ring-2 transition-all`, enableLimits ? "text-slate-700" : "text-slate-400 opacity-60")} 
                        placeholder="0" 
                        value={weeklyLimit} 
                        onChange={e => setWeeklyLimit(e.target.value)} 
                        dir="ltr" 
                      />
                      <span className={cn(`absolute ${language === 'ar' || language === 'ur' ? 'left-4' : 'right-4'} top-3 text-sm font-medium`, enableLimits ? "text-slate-400" : "text-slate-300 opacity-60")}>{currency}</span>
                  </div>
              </div>
          </div>

          <button onClick={handleSaveLimits} className={cn("w-full py-3 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-sm transition-all hover:opacity-90 active:scale-95", t.main, !enableLimits && "opacity-50 grayscale")}>
              {limits.monthly == (monthlyLimit ? parseInt(monthlyLimit) : null) && limits.weekly == (weeklyLimit ? parseInt(weeklyLimit) : null) && enableLimits ? txt.limitSaved : txt.saveLimits} <Plus size={18} />
          </button>
      </div>

      <div className={`mb-4 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
          <h4 className="text-slate-400 font-bold text-sm px-2">{txt.obligationsAndBills}</h4>
      </div>
      
      <div>
        {obligations.length === 0 ? (
          <p className="text-center text-slate-400 py-6 text-sm bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">{txt.noObligationsTable}</p>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {obligations.sort((a,b) => a.payDay - b.payDay).map(ob => (
                <motion.div 
                  key={ob.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-2xl border transition-colors",
                    ob.isPaid ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-100 shadow-sm'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => toggle(ob.id)}
                      className={cn(
                        "w-6 h-6 rounded-md flex items-center justify-center transition-colors border",
                        ob.isPaid ? cn(t.main, "border-transparent text-white") : "border-slate-300 text-transparent hover:border-slate-400"
                      )}
                    >
                      <Check size={14} />
                    </button>
                    <div>
                      <p className={cn("font-bold text-sm", ob.isPaid ? "line-through text-slate-500" : "text-slate-800")}>{ob.name}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                        <Calendar size={10} />
                        {txt.day} {ob.payDay}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-sm text-slate-700" dir="ltr">{ob.amount.toLocaleString()} {currency}</span>
                    <button onClick={() => remove(ob.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2 hover:bg-slate-50 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}
