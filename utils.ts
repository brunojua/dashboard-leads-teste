import { format, parseISO, parse, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatNumber = (value: number) => {
  return new Intl.NumberFormat('pt-BR').format(value);
};

export const formatPercent = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
};

// Robust number parser that handles:
// - Standard numbers: 1000
// - Strings: "1000"
// - Currency strings: "R$ 1.000,00" or "1,000.00"
export const parseCleanNumber = (value: any): number => {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  
  const str = String(value).trim();
  
  // Se for formato brasileiro (tem vírgula como decimal e ponto como milhar)
  // Ex: "1.200,50" -> Remove ponto, troca vírgula por ponto.
  if (str.includes(',') && str.includes('.')) {
    // Assumindo formato BR (ponto separa milhar, virgula decimal) se o ultimo separador for virgula
    if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
       return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    }
  }
  
  // Se tiver apenas vírgula (Ex: "2,50" ou "100,00")
  if (str.includes(',')) {
    return parseFloat(str.replace(',', '.'));
  }

  return parseFloat(str);
};

export const parseDateString = (dateStr: string) => {
  // Handles YYYY-MM-DD
  if (dateStr.includes('-')) {
    return parseISO(dateStr);
  }
  // Handles DD/MM/YYYY
  return parse(dateStr, 'dd/MM/yyyy', new Date());
};

export const formatDate = (dateStr: string) => {
  try {
    const date = parseDateString(dateStr);
    return format(date, 'dd MMM', { locale: ptBR });
  } catch (e) {
    return dateStr;
  }
};

export const calculateDaysRemaining = (endDateStr: string): number => {
  try {
    const end = parseDateString(endDateStr);
    const today = new Date();
    const diff = differenceInDays(end, today);
    return Math.max(0, diff);
  } catch (e) {
    return 0;
  }
};