/** Locale aware date formatting for the ticket overview. */

export function fmtDate(date, lang, withYear) {
    const opts = withYear ? {day: "numeric", month: "short", year: "numeric"} : {day: "numeric", month: "short"};
    return date.toLocaleDateString(lang, opts);
}

/** Short date, with year only when it differs from the current year. */
export function fmtDateAuto(date, lang, today) {
    return fmtDate(date, lang, date.getFullYear() !== today.getFullYear());
}

export function fmtDateTime(s, lang) {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d) ? null : d.toLocaleString(lang, {dateStyle: "medium", timeStyle: "short"});
}
