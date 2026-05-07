import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Category, ThemeColor, LanguageCode, AppMode } from '../lib/types';
import { CATEGORY_ICONS, THEMES, DEFAULT_COMPANY_CATEGORIES, DEFAULT_HOME_CATEGORIES } from '../constants';
import { i18n } from '../lib/i18n';
import { cn } from '../lib/utils';

export function CategoryManager({ 
  categories, 
  onChange, 
  theme,
  language = 'ar',
  mode
}: { 
  categories: Category[], 
  onChange: (cats: Category[]) => void, 
  theme: ThemeColor,
  language?: LanguageCode,
  mode: AppMode
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('ShoppingCart');
  const [color, setColor] = useState('#8b5cf6');
  const t = THEMES[theme];
  const txt = i18n[language];

  const colors = [
    '#f43f5e', '#ec4899', '#d946ef', '#8b5cf6', '#6366f1',
    '#3b82f6', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981',
    '#84cc16', '#eab308', '#f59e0b', '#f97316', '#ef4444'
  ];

  const add = () => {
    if (!name) return;
    onChange([...categories, {
      id: crypto.randomUUID(),
      name,
      icon,
      color
    }]);
    setName('');
    setShowAddForm(false);
  };

  const remove = (id: string) => {
    onChange(categories.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className={`flex justify-between items-center mb-2 ${language === 'ar' || language === 'ur' ? 'flex-row' : 'flex-row-reverse'}`}>
        <button 
           onClick={() => setShowAddForm(!showAddForm)}
           className={cn("px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1 transition-colors", t.soft, t.text)}
        >
          {txt.addCategory} <Plus size={16} />
        </button>
        <h4 className="text-sm font-bold text-slate-400">{txt.manageCategories}</h4>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-4 overflow-hidden"
          >
             <div className="flex justify-between items-center">
                <h5 className="text-sm font-bold text-slate-700">{txt.addCategory}</h5>
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
             </div>
            <input 
              type="text" 
              placeholder={txt.categoryName} 
              value={name} onChange={e => setName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
              dir={language === 'ar' ? 'rtl' : 'ltr'}
            />
            
            <div>
              <label className={`text-xs text-slate-500 mb-2 block ${language === 'ar' ? 'text-right' : 'text-left'}`}>Icon</label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide scroll-smooth snap-x snap-mandatory" dir="ltr" style={{ WebkitOverflowScrolling: 'touch' }}>
                {Object.keys(CATEGORY_ICONS).map(iconName => {
                  const Icon = CATEGORY_ICONS[iconName];
                  return (
                    <button
                      key={iconName}
                      onClick={() => setIcon(iconName)}
                      className={cn("snap-start p-3 rounded-xl transition-colors border shrink-0", icon === iconName ? cn("bg-white shadow-sm", t.border, t.text) : "border-transparent bg-slate-100 text-slate-400 hover:text-slate-600")}
                    >
                      <Icon size={20} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={`text-xs text-slate-500 mb-2 block ${language === 'ar' ? 'text-right' : 'text-left'}`}>Color</label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide scroll-smooth snap-x snap-mandatory" dir="ltr" style={{ WebkitOverflowScrolling: 'touch' }}>
                {colors.map(c => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn("snap-start w-8 h-8 shrink-0 rounded-full border-2 transition-transform", color === c ? "scale-110 border-slate-800" : "border-transparent")}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <button 
              onClick={add}
              disabled={!name}
              className={cn("w-full py-3 rounded-xl text-white font-bold text-sm disabled:opacity-50 transition-colors mt-2", t.main)}
            >
              {txt.saveCategory}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid List */}
      <div className="grid grid-cols-2 gap-3" dir="ltr">
        {categories.map(c => {
          const Icon = CATEGORY_ICONS[c.icon] || CATEGORY_ICONS.ShoppingCart;
          return (
            <div key={c.id} className="flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-100 shadow-sm transition-all hover:border-slate-200">
              <button 
                onClick={() => remove(c.id)}
                className="text-slate-300 hover:text-red-500 transition-colors p-1 disabled:opacity-0"
                disabled={categories.length <= 1}
              >
                <Trash2 size={18} />
              </button>
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-700 text-sm">{c.name}</span>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600" style={{ backgroundColor: `${c.color}20`, color: c.color }}>
                  <Icon size={18} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
