/**
 * Pure functions behind the ticket overview: filtering, sorting, hierarchy
 * grouping, board columns and roadmap layout. No React, no i18n - components
 * translate the keys returned here.
 */

export const NO_ASSIGNEE = "\u0000none";
const DAY = 864e5;

export function startOfToday() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
}

export function parseDate(s) {
    if (!s) return null;
    const d = new Date(s);
    return isNaN(d) ? null : d;
}

export function dayDiff(date, today) {
    const x = new Date(date);
    x.setHours(0, 0, 0, 0);
    return Math.round((x - today) / DAY);
}

/**
 * Classifies a due date.
 * @return {null|{kind: string, days: number, date: Date}} kind is one of
 *   past (issue closed), over, today, soon (within 7 days) or normal
 */
export function dueInfo(s, isOpen, today) {
    const date = parseDate(s);
    if (!date) return null;
    const days = dayDiff(date, today);
    let kind = "normal";
    if (!isOpen) kind = "past";
    else if (days < 0) kind = "over";
    else if (days === 0) kind = "today";
    else if (days <= 7) kind = "soon";
    return {kind, days, date};
}

export function buildIndex(overview) {
    const issues = new Map();
    const milestones = new Map();
    (overview?.issues || []).forEach(i => issues.set(i.number, i));
    (overview?.milestones || []).forEach(m => milestones.set(m.id, m));
    return {issues, milestones};
}

export function isFiltering(filter) {
    return !!(filter.q || filter.label || filter.assignee);
}

export function matchesIssue(issue, filter) {
    if (filter.status === "open" && issue.state !== "open") return false;
    if (filter.status === "closed" && issue.state !== "closed") return false;
    if (filter.label && !issue.labels.some(l => l.name === filter.label)) return false;
    if (filter.assignee) {
        if (filter.assignee === NO_ASSIGNEE) {
            if (issue.assignees.length) return false;
        } else if (!issue.assignees.includes(filter.assignee)) {
            return false;
        }
    }
    if (filter.q) {
        const q = filter.q.toLowerCase().trim();
        const byTitle = issue.title.toLowerCase().includes(q);
        const byNumber = ("#" + issue.number) === q || String(issue.number) === q.replace("#", "");
        if (!byTitle && !byNumber) return false;
    }
    return true;
}

function compareDue(a, b) {
    const da = parseDate(a.dueDate);
    const db = parseDate(b.dueDate);
    if (da && db && +da !== +db) return da - db;
    if (da && !db) return -1;
    if (!da && db) return 1;
    return 0;
}

/** Open issues first, then by due date, then by number. */
export function issueSort(a, b) {
    if (a.state !== b.state) return a.state === "open" ? -1 : 1;
    return compareDue(a, b) || a.number - b.number;
}

/** Board cards: by due date, then by number. */
export function boardSort(a, b) {
    return compareDue(a, b) || a.number - b.number;
}

function closedAtDesc(a, b) {
    return (parseDate(b.closedAt) || 0) - (parseDate(a.closedAt) || 0);
}

/** Open milestones first (earliest due first), closed ones latest first. */
export function milestoneOrder(a, b) {
    if (a.state !== b.state) return a.state === "open" ? -1 : 1;
    const da = parseDate(a.dueOn);
    const db = parseDate(b.dueOn);
    if (da && db) return a.state === "open" ? da - db : db - da;
    if (da) return -1;
    if (db) return 1;
    return a.title.localeCompare(b.title, "de");
}

/** First line of a milestone description mentioning who is responsible. */
export function responsibleLine(description) {
    return (description || "").split("\n")
        .map(s => s.trim())
        .filter(s => /verantwortlich|responsible/i.test(s))
        .map(s => s.replace(/^[-*+>#\s]+/, "").replace(/\*\*|__/g, "").trim())[0] || null;
}

export function percent(done, total) {
    return total ? Math.round(done / total * 100) : 0;
}

/** Labels and assignees present in the data, for the filter selects. */
export function filterOptions(issues) {
    const labels = new Set();
    const people = new Set();
    let unassigned = false;
    issues.forEach(i => {
        i.labels.forEach(l => labels.add(l.name));
        i.assignees.forEach(a => people.add(a));
        if (!i.assignees.length) unassigned = true;
    });
    return {
        labels: [...labels].sort((a, b) => a.localeCompare(b, "de")),
        people: [...people].sort((a, b) => a.localeCompare(b, "de")),
        unassigned
    };
}

/**
 * Root issues (without parent) per milestone id; issues without (known)
 * milestone are collected under "none".
 */
export function rootsByMilestone(issues, milestones) {
    const groups = new Map();
    issues.forEach(i => {
        if (i.parentNumber != null) return;
        const key = i.milestoneId != null && milestones.has(i.milestoneId) ? i.milestoneId : "none";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(i.number);
    });
    return groups;
}

/**
 * Builds the visible tree below an issue. Returns null if neither the issue
 * nor any descendant matches the filter.
 */
export function visibleNode(number, index, filter) {
    const issue = index.issues.get(number);
    if (!issue) return null;
    const kids = issue.childNumbers
        .map(c => visibleNode(c, index, filter))
        .filter(Boolean);
    const self = matchesIssue(issue, filter);
    if (!self && !kids.length) return null;
    kids.sort((a, b) => issueSort(a.issue, b.issue));
    return {issue, self, kids};
}

/** Visible, sorted root nodes of a milestone. */
export function milestoneNodes(roots, index, filter) {
    return (roots || [])
        .map(n => index.issues.get(n))
        .filter(Boolean)
        .sort(issueSort)
        .map(i => visibleNode(i.number, index, filter))
        .filter(Boolean);
}

/** Progress of a milestone: Forgejo counters, or counted for "none". */
export function milestoneProgress(milestone, issues) {
    if (milestone.id === "none") {
        const list = issues.filter(i => i.milestoneId == null);
        return {done: list.filter(i => i.state === "closed").length, total: list.length};
    }
    return {done: milestone.closedIssues, total: milestone.openIssues + milestone.closedIssues};
}

/* ---------- Board ---------- */

const SCOPES = /^(status|board|kanban|spalte|column|stage|phase)$/i;
const WIP = /in arbeit|in bearbeitung|in progress|doing|wip|ongoing/i;
const REVIEW = /review|prüfung|test/i;

/** "Status/2 In Arbeit" -> {scope: "Status", value: "2 In Arbeit"} */
export function scopeOf(name) {
    const i = name.lastIndexOf("/");
    return i > 0 ? {scope: name.slice(0, i).trim(), value: name.slice(i + 1).trim()} : null;
}

/** The most used label scope that looks like board columns, e.g. "Status". */
export function findScope(issues) {
    const seen = {};
    issues.forEach(i => i.labels.forEach(l => {
        const sc = scopeOf(l.name);
        if (sc && SCOPES.test(sc.scope)) seen[sc.scope] = (seen[sc.scope] || 0) + 1;
    }));
    let best = null;
    Object.keys(seen).forEach(k => {
        if (!best || seen[k] > seen[best]) best = k;
    });
    return best;
}

/** "2 In Arbeit" -> {n: 2, t: "In Arbeit"} for ordering columns. */
export function columnKey(value) {
    const m = value.match(/^(\d+)[\s.\-_)]*(.*)$/);
    return m ? {n: +m[1], t: m[2] || value} : {n: 1e9, t: value};
}

/** Workflow stage derived from state and labels like "In Arbeit" or "Review". */
export function stage(issue) {
    if (issue.state === "closed") return "done";
    if (issue.labels.some(l => REVIEW.test(l.name))) return "review";
    if (issue.labels.some(l => WIP.test(l.name))) return "wip";
    return "todo";
}

const DONE_CAP = 15;

function statusColumns(issues, filter) {
    const visible = issues.filter(i => matchesIssue(i, {...filter, status: "all"}));
    const scope = findScope(issues);
    const columns = [];
    if (scope) {
        const colsMap = new Map();
        issues.forEach(i => i.labels.forEach(l => {
            const sc = scopeOf(l.name);
            if (sc && sc.scope === scope && !colsMap.has(l.name)) {
                colsMap.set(l.name, {name: l.name, value: sc.value, color: l.color});
            }
        }));
        const ordered = [...colsMap.values()].sort((a, b) => {
            const A = columnKey(a.value);
            const B = columnKey(b.value);
            return A.n !== B.n ? A.n - B.n : A.t.localeCompare(B.t, "de");
        });
        const inScope = i => i.labels.filter(l => colsMap.has(l.name)).map(l => l.name);
        const noColumn = visible.filter(i => i.state === "open" && !inScope(i).length).sort(boardSort);
        if (noColumn.length) {
            columns.push({key: "nocol", titleKey: "board.column.noColumn", color: "line", items: noColumn,
                subKey: "board.column.noColumn.sub", subParams: {scope}});
        }
        ordered.forEach(c => {
            columns.push({key: "label:" + c.name, title: columnKey(c.value).t, color: "#" + c.color,
                items: visible.filter(i => i.state === "open" && inScope(i).includes(c.name)).sort(boardSort),
                emptyKey: "board.empty.open"});
        });
        columns.push({key: "done", titleKey: "board.column.done", color: "closed",
            items: visible.filter(i => i.state === "closed").sort(closedAtDesc), cap: DONE_CAP,
            subKey: "board.column.done.sub"});
        return {columns, scope};
    }
    [["todo", "board.column.todo", "muted"], ["wip", "board.column.wip", "accent"],
        ["review", "board.column.review", "soon"], ["done", "board.column.done", "closed"]].forEach(([key, titleKey, color]) => {
        const items = visible.filter(i => stage(i) === key);
        if (key === "review" && !items.length) return;
        items.sort(key === "done" ? closedAtDesc : boardSort);
        columns.push({key, titleKey, color, items, cap: key === "done" ? DONE_CAP : 0,
            emptyKey: key === "wip" ? "board.empty.wip" : "board.empty"});
    });
    return {columns, scope: null};
}

function milestoneColumns(issues, milestones, filter, showClosedMs, today) {
    const visible = issues.filter(i => matchesIssue(i, filter));
    const columns = [...milestones.values()]
        .filter(m => showClosedMs || m.state === "open")
        .sort(milestoneOrder)
        .map(m => {
            const due = parseDate(m.dueOn);
            let color = "open";
            if (m.state === "closed") color = "closed";
            else if (due && dayDiff(due, today) < 0) color = "over";
            return {key: "ms:" + m.id, title: m.title, color,
                items: visible.filter(i => i.milestoneId === m.id).sort(boardSort),
                responsible: responsibleLine(m.description), due,
                emptyKey: "board.empty.matching"};
        });
    const none = visible.filter(i => i.milestoneId == null || !milestones.has(i.milestoneId)).sort(boardSort);
    if (none.length) columns.push({key: "ms:none", titleKey: "milestone.none", color: "line", items: none});
    return {columns, scope: null};
}

function assigneeColumns(issues, filter) {
    const visible = issues.filter(i => matchesIssue(i, filter));
    const people = new Set();
    visible.forEach(i => i.assignees.forEach(a => people.add(a)));
    const columns = [...people].sort((a, b) => a.localeCompare(b, "de")).map(p => ({
        key: "p:" + p, title: p, color: "accent",
        items: visible.filter(i => i.assignees.includes(p)).sort(boardSort)
    }));
    const nobody = visible.filter(i => !i.assignees.length).sort(boardSort);
    if (nobody.length) columns.push({key: "p:none", titleKey: "filter.assignee.none", color: "line", items: nobody});
    return {columns, scope: null};
}

/**
 * Columns of the board view.
 * @param {string} boardBy status, milestone or assignee
 * @return {{columns: Array, scope: string|null}} scope is the label scope used
 *   for status columns, if any
 */
export function boardColumns(issues, milestones, filter, boardBy, showClosedMs, today) {
    if (boardBy === "milestone") return milestoneColumns(issues, milestones, filter, showClosedMs, today);
    if (boardBy === "assignee") return assigneeColumns(issues, filter);
    return statusColumns(issues, filter);
}

/* ---------- Roadmap ---------- */

/**
 * Positions of the open milestones with due date on a time axis that always
 * contains today.
 * @return {null|{todayPct: number, stops: Array}} percentages from 0 to 100
 */
export function roadmapLayout(milestones, today) {
    const list = [...milestones.values()]
        .filter(m => m.state === "open" && parseDate(m.dueOn))
        .sort((a, b) => parseDate(a.dueOn) - parseDate(b.dueOn));
    if (!list.length) return null;
    let t0 = Math.min(+today, +parseDate(list[0].dueOn));
    const t1 = Math.max(+today, +parseDate(list[list.length - 1].dueOn));
    const span = Math.max(t1 - t0, DAY * 14);
    const pad = span * 0.08;
    t0 -= pad;
    const end = t0 + span + pad * 2;
    const x = t => (t - t0) / (end - t0) * 100;
    return {
        todayPct: x(+today),
        stops: list.map((m, i) => {
            const due = parseDate(m.dueOn);
            return {
                milestone: m,
                due,
                leftPct: x(+due),
                pct: percent(m.closedIssues, m.openIssues + m.closedIssues),
                over: dayDiff(due, today) < 0,
                up: i % 2 === 1
            };
        })
    };
}
