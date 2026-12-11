import {Box, Tooltip} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import {fmtDate, fmtDateAuto} from "./format";
import {dueInfo, percent, startOfToday} from "./ticketLogic";

/** Black or white text depending on the brightness of the background. */
export function textColor(hex) {
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#172033" : "#ffffff";
}

export function LabelChip({label}) {
    return (
        <Box component="span" sx={{
            fontSize: 12, px: 1, py: "1px", borderRadius: 999, fontWeight: 500, whiteSpace: "nowrap",
            bgcolor: "#" + label.color, color: textColor(label.color)
        }}>
            {label.name}
        </Box>
    );
}

export function ProgressBar({done, total, width = 160, height = 8, color = "status.open", label}) {
    const pct = percent(done, total);
    return (
        <Box component="span" role="img" aria-label={label} sx={{
            width, height, borderRadius: 999, bgcolor: "status.line", overflow: "hidden",
            display: "inline-block", verticalAlign: "middle", flex: "none"
        }}>
            <Box component="i" sx={{display: "block", height: "100%", width: pct + "%", bgcolor: color}} />
        </Box>
    );
}

export function MiniBar({done, total, label}) {
    return (
        <Tooltip title={label}>
            <Box component="span" sx={{fontSize: 12.5, color: "text.secondary", display: "inline-flex", alignItems: "center", gap: 0.6}}>
                <ProgressBar done={done} total={total} width={48} height={5} label={label} />
                {done}/{total}
            </Box>
        </Tooltip>
    );
}

export function Chip({children, tone, title}) {
    const color = tone ? "status." + tone : "text.secondary";
    return (
        <Box component="span" title={title} sx={{
            display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: 12.5, px: 1, py: "1px",
            borderRadius: 999, border: 1, borderColor: tone ? color : "status.line", color,
            whiteSpace: "nowrap", fontWeight: tone === "over" ? 700 : 400
        }}>
            {children}
        </Box>
    );
}

export function DueChip({date, isOpen}) {
    const {t, i18n} = useTranslation();
    const today = startOfToday();
    const info = dueInfo(date, isOpen, today);
    if (!info) return null;
    const d = fmtDateAuto(info.date, i18n.language, today);
    const tone = {over: "over", today: "soon", soon: "soon"}[info.kind];
    return (
        <Chip tone={tone} title={fmtDate(info.date, i18n.language, true)}>
            {t("due." + info.kind, {date: d, count: info.days})}
        </Chip>
    );
}

function hue(login) {
    let h = 0;
    for (let i = 0; i < login.length; i++) h = (h * 31 + login.charCodeAt(i)) % 360;
    return h;
}

export function Avatars({logins, max = 3}) {
    if (!logins?.length) return null;
    return (
        <Box sx={{display: "flex", gap: "2px", flex: "none"}}>
            {logins.slice(0, max).map(login => (
                <Tooltip key={login} title={login}>
                    <Box component="span" sx={{
                        width: 24, height: 24, borderRadius: "50%", display: "grid", placeItems: "center",
                        fontSize: 10.5, fontWeight: 700, color: "#fff", bgcolor: `hsl(${hue(login)} 45% 42%)`
                    }}>
                        {login.slice(0, 2).toUpperCase()}
                    </Box>
                </Tooltip>
            ))}
        </Box>
    );
}

/** Labels, progress of sub-tasks and checklist, due date and comments of an issue. */
export function IssueMeta({issue, index, hideLabel, extra}) {
    const {t} = useTranslation();
    const kids = issue.childNumbers.map(c => index.issues.get(c)).filter(Boolean);
    const kidsDone = kids.filter(k => k.state === "closed").length;
    return (
        <>
            {issue.labels.filter(l => !hideLabel || !hideLabel(l)).map(l => <LabelChip key={l.name} label={l} />)}
            {kids.length > 0 &&
                <MiniBar done={kidsDone} total={kids.length}
                    label={t("issue.subtasks.progress", {done: kidsDone, total: kids.length})} />}
            {issue.checklistTotal > 0 &&
                <MiniBar done={issue.checklistDone} total={issue.checklistTotal}
                    label={t("issue.checklist.progress", {done: issue.checklistDone, total: issue.checklistTotal})} />}
            <DueChip date={issue.dueDate} isOpen={issue.state === "open"} />
            {issue.comments > 0 &&
                <Box component="span" sx={{fontSize: 12.5, color: "text.secondary"}}>
                    {t("issue.comments", {count: issue.comments})}
                </Box>}
            {extra}
        </>
    );
}
