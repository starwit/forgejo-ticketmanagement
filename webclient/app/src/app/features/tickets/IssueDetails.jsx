import {Box, Link, Typography} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import {fmtDate, fmtDateTime} from "./format";
import MarkdownBody from "./MarkdownBody";
import {parseDate} from "./ticketLogic";

/** Facts and description of an issue. */
function IssueDetails({issue, index, embedded}) {
    const {t, i18n} = useTranslation();
    const lang = i18n.language;
    const rows = [];
    const row = (k, v) => {
        if (v == null || v === "") return;
        rows.push(<React.Fragment key={k}><dt>{t(k)}</dt><dd>{v}</dd></React.Fragment>);
    };
    row("issue.details.state", issue.state === "closed" ?
        t("issue.state.closed") + (issue.closedAt ? " " + t("issue.details.closedAt", {date: fmtDateTime(issue.closedAt, lang)}) : "") :
        t("issue.state.open"));
    row("issue.details.assignees", issue.assignees.length ? issue.assignees.join(", ") : t("issue.details.nobody"));
    const ms = issue.milestoneId != null ? index.milestones.get(issue.milestoneId) : null;
    row("issue.details.milestone", ms ? ms.title : t("milestone.none.lower"));
    const due = parseDate(issue.dueDate);
    if (due) row("issue.details.due", fmtDate(due, lang, true));
    row("issue.details.labels", issue.labels.map(l => l.name).join(", "));
    const created = fmtDateTime(issue.createdAt, lang);
    row("issue.details.created", created ? created + (issue.author ? " " + t("issue.details.by", {author: issue.author}) : "") : null);
    row("issue.details.updated", fmtDateTime(issue.updatedAt, lang));
    const hasBody = issue.body && issue.body.trim();

    return (
        <Box id={"d-" + issue.number} sx={embedded ? {} : {
            m: "2px 8px 10px 64px", p: "14px 16px", bgcolor: "status.sunk", border: 1, borderColor: "status.line",
            borderRadius: "10px", fontSize: 14, "@media (max-width:640px)": {ml: 1, mr: 0}
        }}>
            <Box component="dl" sx={{display: "grid", gridTemplateColumns: "max-content 1fr", gap: "4px 16px", m: "0 0 12px",
                "& dt": {color: "text.secondary"}, "& dd": {m: 0}}}>
                {rows}
            </Box>
            <Typography component="h4" sx={{m: "0 0 6px", fontSize: 13, fontWeight: 700, color: "text.secondary"}}>
                {t("issue.details.description")}
            </Typography>
            {hasBody ?
                <MarkdownBody markdown={issue.body} issues={index.issues} /> :
                <Typography sx={{color: "text.secondary", fontSize: 14}}>{t("issue.details.noDescription")}</Typography>}
            <Box sx={{mt: 1.25, display: "flex", gap: 1.75, flexWrap: "wrap", fontSize: 13.5}}>
                <Box component="span" sx={{color: "text.secondary"}}>{t("issue.comments", {count: issue.comments})}</Box>
                {issue.htmlUrl &&
                    <Link href={issue.htmlUrl} target="_blank" rel="noopener noreferrer">{t("issue.openInForgejo")}</Link>}
            </Box>
        </Box>
    );
}

export default IssueDetails;
