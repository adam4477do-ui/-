import { Expense, Obligation, ThemeColor, LanguageCode } from '../lib/types';
import { THEMES, CATEGORY_ICONS } from '../constants';
import { i18n } from '../lib/i18n';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

export function PrintInvoice({
  theme,
  mode,
  expenses,
  obligations,
  currency,
  totalMonth,
  language = 'ar',
  companyName
}: {
  theme: ThemeColor,
  mode: 'home' | 'company',
  expenses: Expense[],
  obligations: Obligation[],
  currency: string,
  totalMonth: number,
  language?: LanguageCode,
  companyName?: string
}) {
  const t = THEMES[theme];
  const txt = i18n[language];
  const dateStr = format(new Date(), 'yyyy/MM/dd HH:mm');
  const invoiceId = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');

  return (
    <div className="print-only p-8 max-w-4xl mx-auto text-slate-900 bg-white min-h-screen" dir={language === 'ar' || language === 'ur' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-slate-200 pb-6 mb-6">
        <div>
          <h1 className={cn("text-3xl font-bold mb-2", t.text)}>
            {mode === 'home' ? txt.monthReportPersonal : (companyName || txt.monthReportBusiness)}
          </h1>
          <p className="text-slate-500">{txt.reportSubtitle}</p>
        </div>
        <div className={`text-sm text-slate-600 ${language === 'ar' || language === 'ur' ? 'text-left' : 'text-right'}`}>
          <p>{txt.date} <span dir="ltr">{dateStr}</span></p>
          <p>{txt.reportNo} #{invoiceId}</p>
        </div>
      </div>

      {/* Summary */}
      <div className="flex gap-6 mb-8">
        <div className={cn("p-4 rounded-xl flex-1 border", t.soft, t.border)}>
          <p className="text-sm font-bold text-slate-600 mb-1">{txt.totalExpensesStr}</p>
          <p className="text-2xl font-bold" dir="ltr">{totalMonth.toLocaleString()} {currency}</p>
        </div>
        <div className="p-4 rounded-xl flex-1 border border-slate-200 bg-slate-50">
          <p className="text-sm font-bold text-slate-600 mb-1">{txt.totalObligationsStr}</p>
          <p className="text-2xl font-bold" dir="ltr">
            {obligations.reduce((acc, o) => acc + o.amount, 0).toLocaleString()} {currency}
          </p>
        </div>
      </div>

      {/* Expenses Table */}
      <h2 className="text-lg font-bold mb-4 border-b pb-2">{txt.expenseDetails}</h2>
      <table className={`w-full mb-8 text-sm ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
        <thead>
          <tr className="bg-slate-100/50">
            <th className="py-2 px-3 border-b border-slate-200">{txt.date}</th>
            <th className="py-2 px-3 border-b border-slate-200">{txt.amount}</th>
            <th className="py-2 px-3 border-b border-slate-200">{txt.notesTable}</th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr><td colSpan={3} className="text-center py-4 text-slate-500">{txt.noExpensesTable}</td></tr>
          ) : (
            expenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(ex => (
              <tr key={ex.id} className="border-b border-slate-100">
                <td className="py-2 px-3 text-slate-600" dir="ltr">{format(new Date(ex.date), 'yyyy/MM/dd HH:mm')}</td>
                <td className="py-2 px-3 font-bold" dir="ltr">{ex.amount.toLocaleString()} {currency}</td>
                <td className="py-2 px-3">{ex.notes || '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Obligations Table */}
      <h2 className="text-lg font-bold mb-4 border-b pb-2">{txt.obligationsAndBills}</h2>
      <table className={`w-full mb-12 text-sm ${language === 'ar' || language === 'ur' ? 'text-right' : 'text-left'}`}>
        <thead>
          <tr className="bg-slate-100/50">
            <th className="py-2 px-3 border-b border-slate-200">{txt.obligationNameTable}</th>
            <th className="py-2 px-3 border-b border-slate-200">{txt.amount}</th>
            <th className="py-2 px-3 border-b border-slate-200">{txt.payDayTable}</th>
            <th className="py-2 px-3 border-b border-slate-200">{txt.statusTable}</th>
          </tr>
        </thead>
        <tbody>
          {obligations.length === 0 ? (
            <tr><td colSpan={4} className="text-center py-4 text-slate-500">{txt.noObligationsTable}</td></tr>
          ) : (
            obligations.map(ob => (
              <tr key={ob.id} className="border-b border-slate-100">
                <td className="py-2 px-3">{ob.name}</td>
                <td className="py-2 px-3 font-bold" dir="ltr">{ob.amount.toLocaleString()} {currency}</td>
                <td className="py-2 px-3">{txt.day} {ob.payDay}</td>
                <td className="py-2 px-3">{ob.isPaid ? txt.paid : txt.notPaid}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Footer / Signature */}
      <div className="flex justify-between items-end pt-12">
        <div className="text-sm text-slate-500">
          <p>{txt.printedBy}</p>
        </div>
        <div className="text-center">
          <div className="w-48 border-b border-slate-400 mb-2"></div>
          <p className="text-sm font-bold text-slate-600">{txt.signature}</p>
        </div>
      </div>
    </div>
  );
}
