const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const date = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });

export const formatCurrency = (value: number) => currency.format(value);
export const formatDate = (value: string | Date) => date.format(new Date(value));
