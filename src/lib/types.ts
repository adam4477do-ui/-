export type AppMode = 'home' | 'company';
export type ThemeColor = 'indigo' | 'rose' | 'emerald' | 'orange' | 'blue' | 'violet' | 'pink' | 'cyan' | 'teal' | 'slate' | 'amber' | 'red' | 'lime' | 'fuchsia';
export type LanguageCode = 'ar' | 'en' | 'fr' | 'es' | 'ur' | 'hi';

export type Expense = {
  id: string;
  amount: number;
  categoryId: string;
  date: string; // ISO string
  notes: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
};

export type Obligation = {
  id: string;
  name: string;
  amount: number;
  payDay: number; // 1-31
  isPaid: boolean;
};

export type BudgetLimits = {
  monthly: number | null;
  weekly: number | null;
};
