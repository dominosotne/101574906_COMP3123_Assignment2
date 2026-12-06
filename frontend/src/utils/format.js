const money = new Intl.NumberFormat('en-CA', {style: 'currency', currency: 'CAD', maximumFractionDigits: 2});
export const formatSalary = value => (value == null || value === '' ? '—' : money.format(Number(value)));
// date_of_joining is a calendar date, so format it in UTC to avoid an off-by-one day.
export const formatDate = value => (value ? new Date(value).toLocaleDateString('en-CA', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}) : '—');
export const toInputDate = value => (value ? new Date(value).toISOString().slice(0, 10) : '');
export const fullName = e => `${e.first_name} ${e.last_name}`;
