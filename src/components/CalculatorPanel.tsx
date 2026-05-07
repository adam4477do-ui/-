import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Delete, Equal } from 'lucide-react';
import { cn } from '../lib/utils';
import { THEMES } from '../constants';
import { ThemeColor } from '../lib/types';

export function CalculatorPanel({ theme, key }: { theme: ThemeColor, key?: React.Key }) {
  const [calc, setCalc] = useState('0');
  const [result, setResult] = useState('');
  
  const ops = ['/', '*', '+', '-'];
  
  const updateCalc = (value: string) => {
    if (
      (ops.includes(value) && calc === '0') ||
      (ops.includes(value) && ops.includes(calc.slice(-1)))
    ) {
      return;
    }
    
    setCalc(calc === '0' && !ops.includes(value) ? value : calc + value);
    
    if (!ops.includes(value)) {
      try {
        setResult(eval(calc === '0' ? value : calc + value).toString());
      } catch {
         // ignore
      }
    }
  };
  
  const calculate = () => {
    try {
      const val = eval(calc).toString();
      setCalc(val);
      setResult('');
    } catch {
       // ignore
    }
  };
  
  const deleteLast = () => {
    if (calc == '') return;
    const value = calc.slice(0, -1);
    setCalc(value || '0');
    try {
      if (!ops.includes(value.slice(-1)) && value) {
        setResult(eval(value).toString());
      } else {
        setResult('');
      }
    } catch { }
  };

  const clear = () => {
    setCalc('0');
    setResult('');
  };

  const t = THEMES[theme];

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 overflow-hidden"
    >
      <div className="bg-slate-50 p-4 rounded-xl mb-4 text-left flex flex-col items-end min-h-[80px] justify-center">
        {result && <span className="text-slate-400 text-sm h-5">{result}</span>}
        <div className="text-3xl font-bold font-mono tracking-wider overflow-x-auto w-full text-right" dir="ltr">
          {calc}
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2" dir="ltr">
        <button onClick={clear} className="p-3 bg-red-50 text-red-500 rounded-xl font-bold text-lg hover:bg-red-100">C</button>
        <button onClick={() => updateCalc('/')} className={cn("p-3 rounded-xl font-bold text-lg", t.soft, t.text)}>/</button>
        <button onClick={() => updateCalc('*')} className={cn("p-3 rounded-xl font-bold text-lg", t.soft, t.text)}>×</button>
        <button onClick={deleteLast} className="p-3 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-200"><Delete size={20} /></button>
        
        {[7,8,9,'-', 4,5,6,'+', 1,2,3].map(item => (
          <button 
            key={item} 
            onClick={() => updateCalc(item.toString())}
            className={cn(
              "p-3 rounded-xl font-bold text-lg",
              typeof item === 'number' ? "bg-slate-100 text-slate-800 hover:bg-slate-200" : cn(t.soft, t.text)
            )}
          >
            {item}
          </button>
        ))}
        
        <button onClick={() => updateCalc('.')} className="p-3 bg-slate-100 text-slate-800 rounded-xl font-bold text-lg hover:bg-slate-200">.</button>
        <button onClick={() => updateCalc('0')} className="p-3 bg-slate-100 text-slate-800 rounded-xl font-bold text-lg hover:bg-slate-200">0</button>
        <button onClick={calculate} className={cn("p-3 rounded-xl flex items-center justify-center col-span-2 text-white shadow-sm hover:!opacity-90", t.main)}><Equal size={24} /></button>
      </div>
    </motion.div>
  );
}
