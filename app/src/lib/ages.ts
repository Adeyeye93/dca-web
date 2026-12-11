/**
 * Client-side mirror of the backend's apps/accounts/ages.py (the 18+ rule
 * from the revised Terms). Used only to pick the right form or message up
 * front. The backend re-checks every date and has the final say. If the two
 * ever disagree (say, a birthday on a timezone boundary), the backend wins.
 *
 * Dates stay as "YYYY-MM-DD" strings, the format both <input type="date">
 * and the API use. They are never turned into Date objects, which would
 * shift them by the browser's timezone.
 */

export const ADULT_AGE = 18;

interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

function parseIsoDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function localToday(): CalendarDate {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

/** Today as YYYY-MM-DD in the browser's timezone. Use it as the `max` of a date-of-birth input. */
export function todayIso(): string {
  const { year, month, day } = localToday();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Whole years old today, or null if the date can't be read. Someone born on
 * 29 February turns a year older on 1 March in non-leap years, the same as
 * the backend.
 */
export function ageFromDateOfBirth(dateOfBirth: string): number | null {
  const dob = parseIsoDate(dateOfBirth);
  if (!dob) return null;
  const today = localToday();
  const hadBirthday = today.month > dob.month || (today.month === dob.month && today.day >= dob.day);
  return today.year - dob.year - (hadBirthday ? 0 : 1);
}

/** True only for a readable, non-future date that is under 18 today. */
export function isMinorDateOfBirth(dateOfBirth: string): boolean {
  const age = ageFromDateOfBirth(dateOfBirth);
  return age !== null && age >= 0 && age < ADULT_AGE && dateOfBirth <= todayIso();
}

/** True only for a readable date that is 18 or older today. */
export function isAdultDateOfBirth(dateOfBirth: string): boolean {
  const age = ageFromDateOfBirth(dateOfBirth);
  return age !== null && age >= ADULT_AGE;
}

/** "Age 7", or "Under 1" for a baby. Show this instead of a date of birth wherever possible. */
export function describeAge(dateOfBirth: string): string | null {
  const age = ageFromDateOfBirth(dateOfBirth);
  if (age === null || age < 0) return null;
  return age === 0 ? "Under 1" : `Age ${age}`;
}

/**
 * "14 March 1990", for the person's own account screen or the sponsor's
 * own dependent screen only. Formatted in UTC from the calendar date, so the
 * day can't shift with the browser's timezone.
 */
export function formatDateOfBirth(dateOfBirth: string): string {
  const dob = parseIsoDate(dateOfBirth);
  if (!dob) return dateOfBirth;
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(dob.year, dob.month - 1, dob.day)));
}
