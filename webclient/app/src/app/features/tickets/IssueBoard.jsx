import {Box, Typography} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import {fmtDateAuto} from "./format";
import {Avatars, IssueMeta} from "./IssueBadges";
import {scopeOf, startOfToday} from "./ticketLogic";

const COLOR_KEYS = ["open", "closed", "over", "soon", "accent", "muted", "line"];

function colColor(theme, c) {
    return COLOR_KEYS.includes(c) ? theme.palette.status[c] : c;
}

function BoardCard({issue, index, scope, boardBy, onOpen}) {
    const {t} = useTranslation();
    const closed = issue.state === "closed";
    const parent = issue.parentNumber != null ? index.issues.get(issue.parentNumber) : null;
    const ms = boardBy !== "milestone" && issue.milestoneId != null ? index.milestones.get(issue.milestoneId) : null;
    const hideLabel = scope ? l => scopeOf(l.name)?.scope === scope : null;
    const sub = {display: "block", fontSize: 12.5, color: "text.secondary", mt: 0.5, overflow: "hidden",
        textOverflow: "ellipsis", whiteSpace: "nowrap"};

    return (
        <Box component="button" type="button" onClick={() => onOpen(issue)}
            aria-label={t("board.card.aria", {number: issue.number, title: issue.title})}
            sx={{display: "block", width: "100%", textAlign: "left", bgcolor: "background.paper", border: 1,
                borderColor: "status.line", borderRadius: "10px", p: "10px 12px", cursor: "pointer", font: "inherit",
                color: "inherit", "&:hover": {borderColor: "status.muted"}}}>
            <Box component="span" sx={{display: "flex", justifyContent: "space-between", gap: 1, alignItems: "center", mb: 0.5}}>
                <Box component="span" sx={{color: "text.secondary", fontWeight: 500, fontSize: 14}}>#{issue.number}</Box>
                <Avatars logins={issue.assignees} />
            </Box>
            <Box component="span" sx={{display: "block", fontWeight: 500, lineHeight: 1.35,
                ...(closed ? {color: "text.secondary", textDecoration: "line-through"} : {})}}>
                {issue.title}
            </Box>
            <Box component="span" sx={{display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.75, alignItems: "center"}}>
                <IssueMeta issue={issue} index={index} hideLabel={hideLabel} />
            </Box>
            {parent && <Box component="span" sx={sub}>{t("board.card.partOf", {number: parent.number, title: parent.title})}</Box>}
            {ms && <Box component="span" sx={sub}>{t("board.card.milestone", {title: ms.title})}</Box>}
        </Box>
    );
}

/** Kanban-like view; changes are made in Forgejo, this is only a view. */
function IssueBoard({columns, scope, boardBy, index, onOpen}) {
    const {t, i18n} = useTranslation();
    const today = startOfToday();

    if (!columns.length || !columns.some(c => c.items.length)) {
        return <Typography sx={{color: "text.secondary", textAlign: "center", p: 4}}>{t("tickets.noResults")}</Typography>;
    }

    return (
        <Box sx={{overflowX: "auto", pb: 1.25, mx: {xs: -1.5, sm: -2.5}, px: {xs: 1.5, sm: 2.5}, scrollSnapType: "x proximity"}}>
            <Box sx={{display: "flex", gap: 1.75, alignItems: "flex-start", minHeight: 200}}>
                {columns.map(c => {
                    const shown = c.cap ? c.items.slice(0, c.cap) : c.items;
                    const title = c.titleKey ? t(c.titleKey) : c.title;
                    let sub = c.subKey ? t(c.subKey, c.subParams) : null;
                    if (boardBy === "milestone") {
                        sub = [c.responsible, c.due ? t("board.column.due", {date: fmtDateAuto(c.due, i18n.language, today)}) : null]
                            .filter(Boolean).join(", ");
                    }
                    return (
                        <Box component="section" key={c.key} aria-label={t("board.column.aria", {title, count: c.items.length})}
                            sx={{flex: {xs: "0 0 82vw", sm: "0 0 290px"}, bgcolor: "status.sunk", border: 1, borderColor: "status.line",
                                borderRadius: "14px", display: "flex", flexDirection: "column", maxHeight: "calc(100vh - 120px)",
                                scrollSnapAlign: "start"}}>
                            <Box sx={{p: "12px 14px 10px", borderBottom: 1, borderColor: "status.line", display: "flex",
                                flexDirection: "column", gap: "3px"}}>
                                <Box component="span" sx={theme => ({height: 3, borderRadius: 3, mb: 0.75, bgcolor: colColor(theme, c.color)})} />
                                <Box component="span" sx={{display: "flex", justifyContent: "space-between", gap: 1, alignItems: "baseline",
                                    fontWeight: 700}}>
                                    <span>{title}</span>
                                    <Box component="span" sx={{fontWeight: 500, color: "text.secondary", fontSize: 13}}>{c.items.length}</Box>
                                </Box>
                                {sub && <Box component="span" sx={{fontSize: 12.5, color: "text.secondary"}}>{sub}</Box>}
                            </Box>
                            <Box sx={{p: 1.25, display: "flex", flexDirection: "column", gap: 1, overflowY: "auto"}}>
                                {shown.length ?
                                    shown.map(i => <BoardCard key={i.number} issue={i} index={index} scope={scope} boardBy={boardBy}
                                        onOpen={onOpen} />) :
                                    <Typography sx={{fontSize: 13, color: "text.secondary", p: "2px 4px 6px"}}>
                                        {t(c.emptyKey || "board.empty")}
                                    </Typography>}
                                {c.items.length > shown.length &&
                                    <Typography sx={{fontSize: 13, color: "text.secondary", p: "2px 4px 6px"}}>
                                        {t("board.more", {shown: shown.length, more: c.items.length - shown.length})}
                                    </Typography>}
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

export default IssueBoard;
