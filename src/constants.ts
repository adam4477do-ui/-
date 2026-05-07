import { 
  ShoppingCart, Coffee, Car, Phone, Zap, Heart, Gift, Briefcase, 
  Home, FileText, Monitor, BookOpen, Utensils, Wrench, Bus, Plane, Target, Layers, Users, CreditCard, Building, Wallet, PieChart, Receipt, ShoppingBag
} from 'lucide-react';
import { Category, ThemeColor } from './lib/types';

export const DEFAULT_HOME_CATEGORIES: Category[] = [
  { id: 'cat_food', name: 'طعام ومشروبات', icon: 'Utensils', color: '#f43f5e' },
  { id: 'cat_trans', name: 'مواصلات', icon: 'Bus', color: '#3b82f6' },
  { id: 'cat_home', name: 'المنزل', icon: 'Home', color: '#10b981' },
  { id: 'cat_shop', name: 'تسوق', icon: 'ShoppingCart', color: '#8b5cf6' },
  { id: 'cat_bills', name: 'فواتير', icon: 'Zap', color: '#f59e0b' },
];

export const DEFAULT_COMPANY_CATEGORIES: Category[] = [
  { id: 'cat_rent', name: 'إيجار المكتب', icon: 'Wallet', color: '#60a5fa' },
  { id: 'cat_salary', name: 'رواتب', icon: 'CreditCard', color: '#34d399' },
  { id: 'cat_marketing', name: 'تسويق ونمو', icon: 'PieChart', color: '#c084fc' },
  { id: 'cat_office', name: 'أدوات مكتبية', icon: 'ShoppingBag', color: '#fbbf24' },
  { id: 'cat_travel', name: 'سفريات عمل', icon: 'Car', color: '#2dd4bf' },
  { id: 'cat_software', name: 'خدمات اشتراك', icon: 'Receipt', color: '#818cf8' },
];

export const DEFAULT_CATEGORIES: Category[] = DEFAULT_HOME_CATEGORIES;

export const CATEGORY_ICONS: Record<string, any> = {
  ShoppingCart, Coffee, Car, Phone, Zap, Heart, Gift, Briefcase, 
  Home, FileText, Monitor, BookOpen, Utensils, Wrench, Bus, Plane, Target, Layers, Users, CreditCard, Building, Wallet, PieChart, Receipt, ShoppingBag
};

export const THEMES: Record<ThemeColor, { main: string, soft: string, text: string, border: string, ring: string, dark: string }> = {
  indigo: { main: 'bg-indigo-600', soft: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-600', ring: 'ring-indigo-600', dark: 'bg-indigo-700' },
  rose:   { main: 'bg-rose-600', soft: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-600', ring: 'ring-rose-600', dark: 'bg-rose-700' },
  emerald:{ main: 'bg-emerald-600', soft: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-600', ring: 'ring-emerald-600', dark: 'bg-emerald-700' },
  orange: { main: 'bg-orange-600', soft: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-600', ring: 'ring-orange-600', dark: 'bg-orange-700' },
  blue:   { main: 'bg-blue-600', soft: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-600', ring: 'ring-blue-600', dark: 'bg-blue-700' },
  violet: { main: 'bg-violet-600', soft: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-600', ring: 'ring-violet-600', dark: 'bg-violet-700' },
  pink:   { main: 'bg-pink-600', soft: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-600', ring: 'ring-pink-600', dark: 'bg-pink-700' },
  cyan:   { main: 'bg-cyan-600', soft: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-600', ring: 'ring-cyan-600', dark: 'bg-cyan-700' },
  teal:   { main: 'bg-teal-600', soft: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-600', ring: 'ring-teal-600', dark: 'bg-teal-700' },
  slate:  { main: 'bg-slate-700', soft: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-700', ring: 'ring-slate-700', dark: 'bg-slate-800' },
  amber:  { main: 'bg-amber-500', soft: 'bg-amber-50',  text: 'text-amber-600', border: 'border-amber-500', ring: 'ring-amber-500', dark: 'bg-amber-600' },
  red:    { main: 'bg-red-600', soft: 'bg-red-50', text: 'text-red-600', border: 'border-red-600', ring: 'ring-red-600', dark: 'bg-red-700' },
  lime:   { main: 'bg-lime-500', soft: 'bg-lime-50', text: 'text-lime-600', border: 'border-lime-500', ring: 'ring-lime-500', dark: 'bg-lime-600' },
  fuchsia:{ main: 'bg-fuchsia-600', soft: 'bg-fuchsia-50', text: 'text-fuchsia-600', border: 'border-fuchsia-600', ring: 'ring-fuchsia-600', dark: 'bg-fuchsia-700' },
};
