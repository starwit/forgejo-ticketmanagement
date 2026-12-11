import {test} from "node:test";
import assert from "node:assert/strict";
import {
    boardColumns, buildIndex, columnKey, dueInfo, findScope, matchesIssue, milestoneOrder,
    NO_ASSIGNEE, responsibleLine, roadmapLayout, rootsByMilestone, stage, visibleNode
} from "./ticketLogic.js";

const today = new Date(2026, 11, 11);
const day = n => new Date(2026, 11, 11 + n, 9).toISOString();

function issue(number, extra = {}) {
    return {number, title: "Ticket " + number, state: "open", labels: [], assignees: [], milestoneId: null,
        dueDate: null, closedAt: null, parentNumber: null, childNumbers: [], ...extra};
}

const all = {q: "", status: "all", label: "", assignee: ""};

test("due dates are classified", () => {
    assert.equal(dueInfo(day(-1), true, today).kind, "over");
    assert.equal(dueInfo(day(0), true, today).kind, "today");
    assert.equal(dueInfo(day(3), true, today).kind, "soon");
    assert.equal(dueInfo(day(30), true, today).kind, "normal");
    assert.equal(dueInfo(day(-5), false, today).kind, "past");
    assert.equal(dueInfo(null, true, today), null);
});

test("filter by status, label, assignee and search", () => {
    const i = issue(12, {title: "Endpunkt bauen", labels: [{name: "Bug", color: "ff0000"}], assignees: ["anna"]});
    assert.ok(matchesIssue(i, all));
    assert.ok(!matchesIssue(i, {...all, status: "closed"}));
    assert.ok(matchesIssue(i, {...all, label: "Bug"}));
    assert.ok(!matchesIssue(i, {...all, label: "Doku"}));
    assert.ok(!matchesIssue(i, {...all, assignee: NO_ASSIGNEE}));
    assert.ok(matchesIssue(i, {...all, q: "#12"}));
    assert.ok(matchesIssue(i, {...all, q: "endpunkt"}));
    assert.ok(!matchesIssue(i, {...all, q: "#1"}));
});

test("tree keeps non-matching parents of matching children as context", () => {
    const parent = issue(1, {childNumbers: [2]});
    const child = issue(2, {parentNumber: 1, title: "Gesucht"});
    const index = buildIndex({issues: [parent, child], milestones: []});
    const node = visibleNode(1, index, {...all, q: "gesucht"});
    assert.equal(node.self, false);
    assert.equal(node.kids.length, 1);
    assert.equal(node.kids[0].self, true);
    assert.equal(visibleNode(1, index, {...all, q: "nichts"}), null);
});

test("roots are grouped by milestone", () => {
    const index = buildIndex({milestones: [{id: 5}], issues: [
        issue(1, {milestoneId: 5}), issue(2, {parentNumber: 1, milestoneId: 5}), issue(3), issue(4, {milestoneId: 99})
    ]});
    const groups = rootsByMilestone([...index.issues.values()], index.milestones);
    assert.deepEqual(groups.get(5), [1]);
    assert.deepEqual(groups.get("none"), [3, 4]);
});

test("milestones: open by due date first, closed last", () => {
    const list = [
        {title: "B", state: "closed", dueOn: day(-10)},
        {title: "C", state: "open", dueOn: day(20)},
        {title: "A", state: "open", dueOn: day(5)}
    ].sort(milestoneOrder);
    assert.deepEqual(list.map(m => m.title), ["A", "C", "B"]);
});

test("responsible line is extracted", () => {
    assert.equal(responsibleLine("Text\n**Verantwortlich:** akoch"), "Verantwortlich: akoch");
    assert.equal(responsibleLine("nothing"), null);
});

test("status columns come from scoped labels", () => {
    const wip = {name: "Status/2 In Arbeit", color: "e7b416"};
    const backlog = {name: "Status/1 Backlog", color: "8a94a6"};
    const issues = [issue(1, {labels: [wip]}), issue(2, {labels: [backlog]}), issue(3),
        issue(4, {state: "closed", closedAt: day(-1)})];
    assert.equal(findScope(issues), "Status");
    assert.deepEqual(columnKey("2 In Arbeit"), {n: 2, t: "In Arbeit"});
    const {columns, scope} = boardColumns(issues, new Map(), {...all, status: "open"}, "status", false, today);
    assert.equal(scope, "Status");
    assert.deepEqual(columns.map(c => c.title || c.titleKey),
        ["board.column.noColumn", "Backlog", "In Arbeit", "board.column.done"]);
    assert.deepEqual(columns[0].items.map(i => i.number), [3]);
    assert.equal(columns[3].items.length, 1);
});

test("without scoped labels the stage is derived from label names", () => {
    assert.equal(stage(issue(1, {labels: [{name: "In Arbeit"}]})), "wip");
    assert.equal(stage(issue(1, {labels: [{name: "Review"}]})), "review");
    assert.equal(stage(issue(1, {state: "closed"})), "done");
    const {columns} = boardColumns([issue(1)], new Map(), all, "status", false, today);
    assert.deepEqual(columns.map(c => c.key), ["todo", "wip", "done"]);
});

test("roadmap places today and milestones", () => {
    const ms = new Map([[1, {id: 1, title: "A", state: "open", dueOn: day(10), openIssues: 1, closedIssues: 1}],
        [2, {id: 2, title: "B", state: "open", dueOn: day(-2), openIssues: 0, closedIssues: 0}],
        [3, {id: 3, title: "C", state: "closed", dueOn: day(4), openIssues: 0, closedIssues: 2}]]);
    const layout = roadmapLayout(ms, today);
    assert.equal(layout.stops.length, 2);
    assert.equal(layout.stops[0].milestone.title, "B");
    assert.equal(layout.stops[0].over, true);
    assert.equal(layout.stops[1].pct, 50);
    assert.ok(layout.todayPct > layout.stops[0].leftPct && layout.todayPct < layout.stops[1].leftPct);
    assert.equal(roadmapLayout(new Map(), today), null);
});
