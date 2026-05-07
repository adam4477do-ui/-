import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Home, Briefcase, Settings, Calendar, Calculator,
  Plus, Printer, AlertCircle, TrendingDown,
  Wallet, PieChart, Trash2, X, History, CalendarDays, Palette, FileText
} from 'lucide-react';
import { useAppStorage } from './hooks/useAppStorage';
import { AppMode, ThemeColor, Expense, Category, Obligation, BudgetLimits, LanguageCode } from './lib/types';
import { DEFAULT_HOME_CATEGORIES, DEFAULT_COMPANY_CATEGORIES, CATEGORY_ICONS, THEMES } from './constants';
import { i18n, LANGUAGES } from './lib/i18n';
import { cn } from './lib/utils';
import { CalculatorPanel } from './components/CalculatorPanel';
import { ObligationsPanel } from './components/ObligationsPanel';
import { PrintInvoice } from './components/PrintInvoice';
import { CategoryManager } from './components/CategoryManager';
import { CalendarPanel } from './components/CalendarPanel';
import { format, isSameMonth, isSameWeek, isSameYear } from 'date-fns';

export default function App() {
  const [mode, setMode] = useAppStorage<AppMode>('appMode', 'home');
  const [theme, setTheme] = useAppStorage<ThemeColor>('appTheme', 'indigo');
  const [currency, setCurrency] = useAppStorage<string>('appCurrency', 'ج.م');

  const pfx = mode === 'home' ? 'home_' : 'company_';
  
  const [expenses, setExpenses] = useAppStorage<Expense[]>(pfx + 'expenses', []);
  const [obligations, setObligations] = useAppStorage<Obligation[]>(pfx + 'obs', []);
  const [limits, setLimits] = useAppStorage<BudgetLimits>(pfx + 'limits', { monthly: null, weekly: null });
  const [categories, setCategories] = useAppStorage<Category[]>(pfx + 'cats', mode === 'home' ? DEFAULT_HOME_CATEGORIES : DEFAULT_COMPANY_CATEGORIES);
  const [language, setLanguage] = useAppStorage<LanguageCode>(pfx + 'lang', 'ar');
  const [companyName, setCompanyName] = useAppStorage<string>(pfx + 'companyName', '');

  const [activeTab, setActiveTab] = useState<'calc' | 'obs' | 'settings' | 'history' | 'calendar' | 'appearance' | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // New Expense State
  const [newAmount, setNewAmount] = useState('');
  const [newCat, setNewCat] = useState(categories[0]?.id || '');
  const [newNotes, setNewNotes] = useState('');

  const [historyFrom, setHistoryFrom] = useState('');
  const [historyTo, setHistoryTo] = useState('');

  const t = THEMES[theme];
  const txt = i18n[language];

  // Calculations
  const now = new Date();
  
  const monthlyExpenses = useMemo(() => 
    expenses.filter(e => isSameMonth(new Date(e.date), now)),
  [expenses, now]);

  const weeklyExpenses = useMemo(() => 
    expenses.filter(e => isSameWeek(new Date(e.date), now, { weekStartsOn: 6 })),
  [expenses, now]);

  const dailyExpenses = useMemo(() => 
    expenses.filter(e => {
      const d1 = new Date(e.date);
      return d1.getDate() === now.getDate() && d1.getMonth() === now.getMonth() && d1.getFullYear() === now.getFullYear();
    }),
  [expenses, now]);

  const yearlyExpenses = useMemo(() => 
    expenses.filter(e => isSameYear(new Date(e.date), now)),
  [expenses, now]);

  const totalYear = yearlyExpenses.reduce((a, b) => a + b.amount, 0);

  const totalMonth = monthlyExpenses.reduce((a, b) => a + b.amount, 0);
  const totalWeek = weeklyExpenses.reduce((a, b) => a + b.amount, 0);
  const totalDay = dailyExpenses.reduce((a, b) => a + b.amount, 0);

  const historyExpenses = useMemo(() => {
    return expenses.filter(e => {
      const ed = new Date(e.date);
      if (historyFrom) {
        const fromDate = new Date(historyFrom);
        fromDate.setHours(0, 0, 0, 0);
        if (ed < fromDate) return false;
      }
      if (historyTo) {
        const toDate = new Date(historyTo);
        toDate.setHours(23, 59, 59, 999);
        if (ed > toDate) return false;
      }
      return true;
    });
  }, [expenses, historyFrom, historyTo]);

  const totalHistory = historyExpenses.reduce((a, b) => a + b.amount, 0);

  // Stats for "Average Daily" -> based on month total / current day of month
  const currentDayOfMonth = now.getDate();
  const avgDaily = currentDayOfMonth > 0 ? (totalMonth / currentDayOfMonth) : 0;

  const nonPaidCount = obligations.filter(ob => !ob.isPaid).length;

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  React.useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmount || !newCat) return;
    
    const amountNum = parseFloat(newAmount);
    
    const newTotalWeek = totalWeek + amountNum;
    const newTotalMonth = totalMonth + amountNum;

    let exceededMessage = null;

    if (limits.monthly && newTotalMonth > limits.monthly) {
      exceededMessage = txt.monthlyBudgetExceeded;
    } else if (limits.weekly && newTotalWeek > limits.weekly) {
      exceededMessage = txt.weeklyBudgetExceeded;
    }

    if (exceededMessage) {
      setToastMessage(exceededMessage);
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(exceededMessage);
        utterance.lang = language;
        // Optionally adjust the rate/pitch if you want a particular tone
        window.speechSynthesis.speak(utterance);
      }
    }

    setExpenses([{
      id: crypto.randomUUID(),
      amount: amountNum,
      categoryId: newCat,
      date: new Date().toISOString(),
      notes: newNotes
    }, ...expenses]);

    setNewAmount('');
    setNewNotes('');
    setIsAdding(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <PrintInvoice 
        theme={theme} mode={mode} currency={currency} 
        expenses={activeTab === 'history' ? historyExpenses : monthlyExpenses} 
        obligations={obligations} 
        totalMonth={activeTab === 'history' ? totalHistory : totalMonth} 
        language={language}
        companyName={companyName}
      />
      
      <div className="no-print min-h-screen bg-slate-50 pb-24 font-tajawal flex flex-col mx-auto max-w-xl shadow-2xl relative">
        
        {/* Header */}
        <div className={cn("px-6 pt-8 pb-6 rounded-b-[32px] text-white shadow-lg relative overflow-hidden", t.main)}>
          {/* Background circles for premium feel */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white opacity-5 mix-blend-overlay"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-white opacity-5 mix-blend-overlay"></div>
          
          <div className="relative z-10 flex justify-between items-center mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Wallet size={24} />
              {mode === 'home' ? txt.titlePersonal : txt.titleBusiness}
            </h1>
            <button 
              onClick={() => setActiveTab('appearance')}
              className="text-sm px-3 py-1.5 flex items-center gap-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors text-white font-bold"
            >
               {txt.appearance} <Palette size={16} />
            </button>
          </div>

          <div className="relative z-10 text-center mb-2">
            <p className="text-white/80 text-sm mb-1">{txt.totalMonthly}</p>
            <div className="text-5xl font-black tracking-tight" dir="ltr">
              {totalMonth.toLocaleString()} <span className="text-2xl opacity-80 font-medium">{currency}</span>
            </div>
          </div>
        </div>

        {/* Alerts / Limits */}
        <div className="px-5 mt-4">
          <AnimatePresence>
            {limits.monthly && totalMonth > limits.monthly && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl flex items-center gap-3 mb-3 shadow-sm"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="bg-red-100 p-2 rounded-full"><AlertCircle size={20} /></div>
                <div>
                  <p className="font-bold text-sm">{txt.monthlyBudgetExceeded}</p>
                  <p className="text-xs opacity-90" dir="ltr">{txt.over}: {(totalMonth - limits.monthly).toLocaleString()} {currency}</p>
                </div>
              </motion.div>
            )}
            {limits.weekly && totalWeek > limits.weekly && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-orange-50 border border-orange-200 text-orange-600 p-3 rounded-xl flex items-center gap-3 mb-3 shadow-sm"
                dir={language === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="bg-orange-100 p-2 rounded-full"><AlertCircle size={20} /></div>
                <div>
                  <p className="font-bold text-sm">{txt.weeklyBudgetExceeded}</p>
                  <p className="text-xs opacity-90" dir="ltr">{txt.over}: {(totalWeek - limits.weekly).toLocaleString()} {currency}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-red-100 flex flex-col items-start relative overflow-hidden">
              <div className={`w-1 h-full bg-red-400 absolute top-0 ${language === 'ar' ? 'right-0' : 'left-0'}`}></div>
              <p className="text-xs text-slate-500 font-bold mb-1 flex items-center gap-1">
                <TrendingDown size={14} className="text-red-500" />
                {txt.todayExpense}
              </p>
              <p className="text-xl font-bold text-slate-800" dir="ltr">{totalDay.toLocaleString()} <span className="text-xs text-slate-400">{currency}</span></p>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100 flex flex-col items-start relative overflow-hidden">
              <div className={`w-1 h-full bg-emerald-400 absolute top-0 ${language === 'ar' ? 'right-0' : 'left-0'}`}></div>
              <p className="text-xs text-slate-500 font-bold mb-1 flex items-center gap-1">
                <PieChart size={14} className="text-emerald-500" />
                {txt.dailyAvg}
              </p>
              <p className="text-xl font-bold text-slate-800" dir="ltr">{Math.round(avgDaily).toLocaleString()} <span className="text-xs text-slate-400">{currency}</span></p>
            </div>
          </div>

          {/* Tools Grid */}
          <div className="grid grid-cols-5 gap-2 mb-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <ToolButton icon={<Calculator size={22} />} label={txt.calc} active={activeTab === 'calc'} color={theme} onClick={() => setActiveTab(activeTab === 'calc' ? null : 'calc')} />
            <ToolButton icon={<FileText size={22} />} label={txt.bills} active={activeTab === 'obs'} color={theme} onClick={() => setActiveTab(activeTab === 'obs' ? null : 'obs')} badgeCount={nonPaidCount} />
            <ToolButton icon={<CalendarDays size={22} />} label={txt.calendar} active={activeTab === 'calendar'} color={theme} onClick={() => setActiveTab(activeTab === 'calendar' ? null : 'calendar')} />
            <ToolButton icon={<History size={22} />} label={txt.history} active={activeTab === 'history'} color={theme} onClick={() => setActiveTab(activeTab === 'history' ? null : 'history')} />
            <ToolButton icon={<Settings size={22} />} label={txt.settings} active={activeTab === 'settings'} color={theme} onClick={() => setActiveTab(activeTab === 'settings' ? null : 'settings')} />
          </div>

          {/* Active Tool Area */}
          <AnimatePresence mode="wait">
            {activeTab === 'calc' && <CalculatorPanel key="calc" theme={theme} />}
            {activeTab === 'obs' && <ObligationsPanel key="obs" theme={theme} obligations={obligations} onChange={setObligations} currency={currency} limits={limits} onLimitsChange={setLimits} onClose={() => setActiveTab(null)} language={language} />}
            {activeTab === 'calendar' && <CalendarPanel key="calendar" theme={theme} expenses={expenses} currency={currency} onClose={() => setActiveTab(null)} language={language} />}
            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative">
                {/* Header */}
                <div className="flex justify-between items-center mb-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                  <button onClick={() => setActiveTab(null)} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={20} /></button>
                  <h3 className="font-bold text-slate-800 text-lg">{txt.appSettings}</h3>
                </div>

                {/* Mode Selection */}
                <div className="mb-6">
                  <h4 className={`text-sm font-bold text-slate-400 mb-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                     {txt.usageMode}
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setMode('company')}
                      className={cn("flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all", mode === 'company' ? cn(t.border, t.soft, t.text) : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100')}
                    >
                      <Briefcase size={28} />
                      <span className="font-bold">{txt.companyExpenses}</span>
                    </button>
                    <button 
                      onClick={() => setMode('home')}
                      className={cn("flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 transition-all", mode === 'home' ? cn(t.border, t.soft, t.text) : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100')}
                    >
                      <Wallet size={28} />
                      <span className="font-bold">{txt.personalExpenses}</span>
                    </button>
                  </div>
                </div>

                {mode === 'company' && (
                  <div className="mb-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                    <label className={`text-sm font-bold text-slate-400 block mb-3 ${language === 'ar' ? 'text-right' : 'text-left'}`}>
                      {txt.companyNameLabel}
                    </label>
                    <input 
                      type="text" 
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder={txt.companyNamePlaceholder}
                      className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:border-transparent transition-all shadow-sm"
                      style={{ focusRingColor: THEMES[theme].main }}
                    />
                  </div>
                )}

                {/* Category Management */}
                <div className="pt-6 border-t border-slate-100">
                  <CategoryManager categories={categories} onChange={setCategories} theme={theme} language={language} mode={mode} />
                </div>
                  
                <div className="pt-8 border-t border-slate-100 mt-6">
                  <button 
                    onClick={() => {
                      if (window.confirm(txt.confirmClear)) {
                        setExpenses([]);
                        setObligations([]);
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-100 transition-colors"
                  >
                    <Trash2 size={18} />
                    {txt.clearAllData} ({mode === 'home' ? txt.modePersonal : txt.modeBusiness})
                  </button>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'appearance' && (
              <motion.div key="appearance" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative">
                {/* Header */}
                <div className="flex justify-between items-center mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                  <button onClick={() => setActiveTab(null)} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={20} /></button>
                  <h3 className="font-bold text-slate-800 text-lg">{txt.appearanceSettings}</h3>
                </div>

                {/* Language Configuration */}
                <div className="mb-6">
                   <label className={`text-sm font-bold text-slate-400 block mb-3 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
                     {txt.language}
                   </label>
                   <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide scroll-smooth snap-x snap-mandatory" style={{ WebkitOverflowScrolling: 'touch' }} dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                      {LANGUAGES.map(lang => (
                        <button key={lang.code} onClick={() => setLanguage(lang.code)} className={cn("snap-start whitespace-nowrap px-6 py-3 rounded-xl font-bold border-2 transition-all flex-shrink-0 cursor-pointer", language === lang.code ? cn(t.border, t.soft, t.text) : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100')}>{lang.name}</button>
                      ))}
                   </div>
                </div>

                {/* Theme Configuration */}
                <div className="mb-6 border-t border-slate-100 pt-6">
                  <label className={`text-sm font-bold text-slate-400 block mb-3 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
                    {txt.appColor}
                  </label>
                  <div className="flex gap-3 relative z-10 w-full overflow-x-auto pb-4 scrollbar-hide scroll-smooth snap-x snap-mandatory" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'} style={{ WebkitOverflowScrolling: 'touch' }}>
                    {Object.keys(THEMES).map(color => (
                      <button key={color} onClick={() => setTheme(color as ThemeColor)} className={cn("snap-start w-12 h-12 rounded-full border-[3px] shrink-0 transition-transform shadow-sm flex items-center justify-center cursor-pointer", theme === color ? 'border-slate-800 scale-110' : 'border-transparent', THEMES[color as ThemeColor].main)} />
                    ))}
                  </div>
                </div>
                
                {/* Currency Configuration */}
                <div className="mb-2 border-t border-slate-100 pt-6">
                  <label className={`text-sm font-bold text-slate-400 block mb-3 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
                    {txt.currency}
                  </label>
                  <div className="flex gap-3 relative z-10 w-full overflow-x-auto pb-4 scrollbar-hide scroll-smooth snap-x snap-mandatory" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'} style={{ WebkitOverflowScrolling: 'touch' }}>
                    {['ج.م', 'ر.س', 'د.إ', 'د.ك', 'ع.د', 'ر.ع', 'د.ب', 'ر.ق', 'د.أ', 'ل.ل', 'د.م.', 'د.ت', 'د.ج', '$', '€', '£', '¥'].map(cur => (
                      <button key={cur} onClick={() => setCurrency(cur)} className={cn("snap-start px-6 py-3 rounded-2xl border shrink-0 font-bold transition-transform shadow-sm text-lg cursor-pointer", currency === cur ? cn(t.main, 'text-white border-transparent scale-105 shadow-md') : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100')}>{cur}</button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'history' && (
              <motion.div key="history" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative">
                <div className="flex justify-between items-center mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                  <button onClick={() => setActiveTab(null)} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={20} /></button>
                  <h3 className="font-bold text-slate-800 text-lg">{txt.historyTitle}</h3>
                </div>

                {/* Summaries */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-w-0">
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mb-1 truncate">{txt.todayExpense}</p>
                    <p className="text-sm sm:text-base font-bold text-slate-800 truncate" dir="ltr">{totalDay.toLocaleString()}</p>
                    <span className="text-[9px] text-slate-400">{currency}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-w-0">
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mb-1 truncate">{txt.thisWeek}</p>
                    <p className="text-sm sm:text-base font-bold text-slate-800 truncate" dir="ltr">{totalWeek.toLocaleString()}</p>
                    <span className="text-[9px] text-slate-400">{currency}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-w-0">
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mb-1 truncate">{txt.thisMonth}</p>
                    <p className="text-sm sm:text-base font-bold text-slate-800 truncate" dir="ltr">{totalMonth.toLocaleString()}</p>
                    <span className="text-[9px] text-slate-400">{currency}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center flex flex-col justify-center min-w-0">
                    <p className="text-[10px] sm:text-xs text-slate-500 font-bold mb-1 truncate">{txt.thisYear}</p>
                    <p className="text-sm sm:text-base font-bold text-slate-800 truncate" dir="ltr">{totalYear.toLocaleString()}</p>
                    <span className="text-[9px] text-slate-400">{currency}</span>
                  </div>
                </div>

                {/* Date Filter */}
                <div className="flex flex-col gap-3 mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
                  <p className="text-sm font-bold text-slate-600">{txt.customDateRange}</p>
                  <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">{txt.from}</label>
                      <input 
                        type="date" 
                        value={historyFrom} 
                        onChange={(e) => setHistoryFrom(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">{txt.to}</label>
                      <input 
                        type="date" 
                        value={historyTo} 
                        onChange={(e) => setHistoryTo(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                  {(historyFrom || historyTo) && (
                    <div className="flex justify-between items-center bg-slate-100 px-3 py-2 rounded-xl mt-1">
                      <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                         {txt.totalSpan} <span className={cn("text-sm", t.text)} dir="ltr">{totalHistory.toLocaleString()} {currency}</span>
                      </span>
                      <button onClick={() => { setHistoryFrom(''); setHistoryTo(''); }} className="text-xs text-slate-500 hover:text-slate-800 font-bold underline">
                        {txt.clear}
                      </button>
                    </div>
                  )}
                </div>

                {/* Print Button */}
                <button 
                  onClick={handlePrint}
                  className="w-full mb-6 py-4 bg-emerald-50 text-emerald-600 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-100 transition-colors border border-emerald-100"
                >
                  {txt.printReport} <Printer size={20} />
                </button>

                <div className="max-h-64 overflow-y-auto space-y-2 pr-1 scrollbar-hide">
                  {historyExpenses.length === 0 ? <p className="text-sm text-slate-400 text-center py-4">{txt.noExpensesSelected}</p> : historyExpenses.map(ex => {
                    const cat = categories.find(c => c.id === ex.categoryId) || categories[0];
                    const Icon = CATEGORY_ICONS[cat?.icon] || Wallet;
                    return (
                      <div key={ex.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg text-white" style={{ backgroundColor: cat?.color || '#cbd5e1' }}><Icon size={16} /></div>
                          <div>
                            <p className="font-bold text-sm text-slate-800">{cat?.name}</p>
                            <p className="text-xs text-slate-500" dir="ltr">{format(new Date(ex.date), 'dd/MM/yyyy HH:mm')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-left flex flex-col justify-end">
                            <p className="font-bold text-slate-800 text-sm" dir="ltr">{ex.amount.toLocaleString()} <span className="text-[10px] text-slate-400">{currency}</span></p>
                            {ex.notes && <p className="text-[10px] text-slate-500 text-right">{ex.notes}</p>}
                          </div>
                          <button 
                            onClick={() => setExpenses(expenses.filter(e => e.id !== ex.id))}
                            className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add Expense Section */}
          <div className="mt-8">
            <h2 className="text-lg font-bold text-slate-800 mb-4 px-1">عمليات اليوم</h2>
            <div className="space-y-3">
              <AnimatePresence>
                {dailyExpenses.map(ex => {
                  const cat = categories.find(c => c.id === ex.categoryId) || categories[0];
                  const Icon = CATEGORY_ICONS[cat?.icon] || Wallet;
                  return (
                    <motion.div key={ex.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl text-white shadow-sm" style={{ backgroundColor: cat?.color || '#cbd5e1' }}>
                          <Icon size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{cat?.name}</p>
                          {ex.notes && <p className="text-xs text-slate-500 mt-0.5">{ex.notes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-left">
                          <p className="font-bold text-lg text-slate-800 tracking-tight" dir="ltr"> -{ex.amount.toLocaleString()} </p>
                        </div>
                        <button 
                          onClick={() => setExpenses(expenses.filter(e => e.id !== ex.id))}
                          className="text-red-400 p-2 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
            {dailyExpenses.length === 0 && !isAdding && (
              <div className="text-center py-10 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-2xl mt-4">
                لم تقم بتسجيل أي مصروف اليوم
              </div>
            )}
          </div>
        </div>

        {/* Floating Add Area */}
        <div className="fixed bottom-0 left-0 right-0 max-w-xl mx-auto p-4 z-50 pointer-events-none">
          <AnimatePresence>
            {isAdding && (
              <motion.div 
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 50, scale: 0.9 }}
                className="bg-white rounded-[32px] p-6 shadow-2xl border border-slate-100 mb-4 pointer-events-auto"
              >
                <form onSubmit={handleAddExpense} className="flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">إضافة مصروف</h3>
                    <button type="button" onClick={() => setIsAdding(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">x</button>
                  </div>
                  <div>
                    <input 
                      autoFocus type="number" step="any" placeholder={"0.00 " + currency}
                      value={newAmount} onChange={e => setNewAmount(e.target.value)}
                      className={cn("w-full text-4xl font-black bg-slate-50 py-4 px-4 rounded-2xl outline-none focus:ring-4 transition-all text-left", t.text, "focus:" + t.ring, "focus:ring-opacity-20")}
                      dir="ltr"
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {categories.map(c => {
                      const Icon = CATEGORY_ICONS[c.icon] || Wallet;
                      return (
                        <button type="button" key={c.id} onClick={() => setNewCat(c.id)}
                          className={cn("flex flex-col items-center gap-2 p-3 rounded-2xl min-w-[72px] shrink-0 border-2 transition-all", newCat === c.id ? cn(t.border, t.soft) : 'border-transparent bg-slate-50 grayscale')}
                        >
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: c.color }}>
                            <Icon size={18} />
                          </div>
                          <span className="text-[10px] font-bold text-slate-600 line-clamp-1">{c.name}</span>
                        </button>
                      )
                    })}
                  </div>
                  <div>
                    <input type="text" placeholder="ملاحظات (اختياري)" value={newNotes} onChange={e => setNewNotes(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2"
                    />
                  </div>
                  <button type="submit" disabled={!newAmount || !newCat} className={cn("w-full py-4 mt-2 rounded-[20px] font-bold text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100", t.main)}>
                    تسجيل المصروف
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {!isAdding && (
            <motion.button 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setIsAdding(true)}
              className={cn("mx-auto flex items-center justify-center w-16 h-16 rounded-full text-white shadow-xl pointer-events-auto border-4 border-slate-50", t.main)}
            >
              <Plus size={32} />
            </motion.button>
          )}
        </div>

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 bg-red-600 text-white rounded-full shadow-2xl flex items-center gap-3 font-bold w-11/12 max-w-md"
              dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}
            >
              <AlertCircle size={24} className="animate-pulse shrink-0" />
              <span className="text-sm md:text-base">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </>
  );
}

function ToolButton({ icon, label, active, color, onClick }: { icon: React.ReactNode, label: string, active: boolean, color: ThemeColor, onClick: () => void }) {
  const t = THEMES[color];
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all border shadow-sm",
        active ? cn(t.soft, t.border, t.text) : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
      )}
    >
      {icon}
      <span className="text-[10px] sm:text-xs font-bold">{label}</span>
    </button>
  );
}
