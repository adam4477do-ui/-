import React from 'react';
import { motion } from 'motion/react';
import { X, Calendar as CalIcon, Moon } from 'lucide-react';
import { cn } from '../lib/utils';
import { THEMES } from '../constants';
import { i18n } from '../lib/i18n';
import { ThemeColor, Expense, LanguageCode } from '../lib/types';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';

export function CalendarPanel({ 
  theme, 
  expenses, 
  currency, 
  onClose,
  language = 'ar',
  key
}: { 
  theme: ThemeColor, 
  expenses: Expense[], 
  currency: string, 
  onClose: () => void,
  language?: LanguageCode,
  key?: React.Key
}) {
  const t = THEMES[theme];
  const txt = i18n[language];
  const now = new Date();
  
  // Base locale for formatting
  const getLocale = () => {
     switch(language) {
       case 'ar': return 'ar-EG';
       case 'fr': return 'fr-FR';
       case 'es': return 'es-ES';
       case 'hi': return 'hi-IN';
       case 'ur': return 'ur-PK';
       default: return 'en-US';
     }
  };
  
  // Format dates
  const gregorianDate = new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  const gregorianDayName = new Intl.DateTimeFormat(getLocale(), { weekday: 'long' }).format(now);
  
  const hijriDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 6 }); // Saturday as start
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 6 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  
  const weekDayNames = txt.daysInWeek;
  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 0.95 }} 
      className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative mb-4"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={20} /></button>
        <h3 className="font-bold text-slate-800 text-lg">{txt.calendarTitle}</h3>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
        {/* Gregorian */}
        <div className={cn(`p-5 rounded-2xl flex items-center justify-between border border-transparent shadow-sm relative overflow-hidden ${language === 'ar' || language === 'ur' ? 'flex-row' : 'flex-row-reverse'}`, t.main, "text-white")}>
          <div className={`relative z-10 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
            <p className={`text-sm opacity-80 mb-2 flex items-center gap-2 ${language === 'ar' || language === 'ur' ? 'justify-end' : 'justify-start max-w-full'}`}>
               {txt.calendarTitle} <CalIcon size={14} />
            </p>
            <p className="text-2xl font-bold font-tajawal">{gregorianDate}</p>
          </div>
          <div className="relative z-10 text-xl font-bold opacity-80 font-tajawal">
            {gregorianDayName}
          </div>
          <CalIcon size={120} className={`absolute ${language === 'ar' || language === 'ur' ? '-left-6' : '-right-6'} -top-6 opacity-[0.08]`} />
        </div>

        {/* Hijri */}
        <div className={cn(`p-5 rounded-2xl flex items-center justify-between border relative overflow-hidden ${language === 'ar' || language === 'ur' ? 'flex-row' : 'flex-row-reverse'}`, t.soft, t.border, t.text)}>
          <div className={`relative z-10 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
            <p className={cn("text-sm mb-2 flex items-center gap-2 opacity-80", language === 'ar' || language === 'ur' ? 'justify-end' : 'justify-start', t.text)}>
               Hijri <Moon size={14} />
            </p>
            <p className="text-2xl font-bold font-tajawal">{hijriDate}</p>
          </div>
          <Moon size={100} className={`absolute ${language === 'ar' || language === 'ur' ? '-left-2' : '-right-2'} -bottom-6 opacity-10`} />
        </div>
      </div>
      
      {/* Month Calendar */}
      <div className="border-t border-slate-100 pt-5 mt-2">
         <h4 className={`text-sm font-bold text-slate-800 mb-4 ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>{txt.monthExpenses}</h4>
         
         <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
           {weekDayNames.map((day: string) => (
              <div key={day} className="text-center text-[10px] sm:text-xs font-bold text-slate-400 py-1">
                 {day}
              </div>
           ))}
         </div>
         
         <div className="grid grid-cols-7 gap-1 sm:gap-2" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
            {calendarDays.map((d, i) => {
              const isToday = isSameDay(d, now);
              const isCurrentMonth = isSameMonth(d, now);
              const dayExpenses = expenses.filter(e => isSameDay(new Date(e.date), d));
              const dTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
              
              return (
                <div key={i} className={cn("flex flex-col items-center justify-center p-2 rounded-xl border relative group transition-colors", 
                  isToday ? cn(t.border, t.soft) : 
                  isCurrentMonth ? "border-slate-100 bg-slate-50 hover:bg-slate-100 cursor-pointer" : "border-transparent bg-transparent opacity-40 grayscale pointer-events-none"
                )}>
                  {dTotal > 0 && (
                     <div className="absolute -top-8 bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20 font-mono">
                        {dTotal.toLocaleString()} {currency}
                     </div>
                  )}
                  
                  <span className={cn("text-xs sm:text-sm font-bold", isToday ? t.text : "text-slate-800")}>{d.getDate()}</span>
                  
                  <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5", dTotal > 0 ? t.main : "bg-transparent")}></div>
                </div>
              );
            })}
         </div>
      </div>
    </motion.div>
  );
}
