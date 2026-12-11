import {Box, Link} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import React from "react";
import {useTranslation} from "react-i18next";
import {Avatars, Chip, IssueMeta} from "./IssueBadges";
import IssueDetails from "./IssueDetails";

const rotate = open => ({transition: "transform .15s", transform: open ? "none" : "rotate(-90deg)"});

/**
 * One issue in the hierarchy with its visible sub-tasks.
 * @param {object} node result of visibleNode()
 */
function IssueTreeNode({node, index, parent, ui}) {
    const {t} = useTranslation();
    const {issue, self, kids} = node;
    const n = issue.number;
    const key = "i" + n;
    const open = ui.filtering ? true : !ui.collapsed[key];
    const detailsOpen = !!ui.details[n];
    const closed = issue.state === "closed";

    let otherMilestone = null;
    if (parent && issue.milestoneId !== parent.milestoneId) {
        const ms = issue.milestoneId != null ? index.milestones.get(issue.milestoneId) : null;
        otherMilestone = (
            <Chip title={t("issue.otherMilestone.hint")}>
                {t("issue.otherMilestone", {title: ms ? ms.title : t("milestone.none.lower")})}
            </Chip>);
    }

    return (
        <li>
            <Box sx={{display: "flex", gap: 1.25, alignItems: "flex-start", p: 1, borderRadius: "6px",
                opacity: self ? 1 : 0.55, "&:hover": {bgcolor: "status.sunk"}}}>
                {kids.length ?
                    <Box component="button" type="button" aria-expanded={open} aria-controls={"k-" + n}
                        aria-label={t("issue.toggleSubtasks", {number: n})} onClick={() => ui.toggleCollapsed(key)}
                        sx={{flex: "none", width: 22, height: 22, border: 0, bgcolor: "transparent", cursor: "pointer",
                            display: "grid", placeItems: "center", color: "text.secondary", mt: "1px", p: 0}}>
                        <ExpandMoreIcon fontSize="small" sx={rotate(open)} />
                    </Box> :
                    <Box component="span" aria-hidden="true" sx={{flex: "none", width: 22}} />}
                <Box component="span" role="img" aria-label={t(closed ? "issue.state.closed" : "issue.state.open")}
                    title={t(closed ? "issue.state.closed" : "issue.state.open")}
                    sx={{flex: "none", width: 12, height: 12, borderRadius: "50%", mt: "6px", border: 2,
                        borderColor: closed ? "status.closed" : "status.open", bgcolor: closed ? "status.closed" : "transparent"}} />
                <Box sx={{flex: 1, minWidth: 0}}>
                    <Box sx={{display: "flex", flexWrap: "wrap", gap: "4px 8px", alignItems: "baseline"}}>
                        {issue.htmlUrl ?
                            <Link href={issue.htmlUrl} target="_blank" rel="noopener noreferrer" underline="hover"
                                title={t("issue.openInForgejo")} sx={{color: "text.secondary", fontWeight: 500, fontSize: 14}}>
                                #{n}
                            </Link> :
                            <Box component="span" sx={{color: "text.secondary", fontWeight: 500, fontSize: 14}}>#{n}</Box>}
                        <Box component="button" type="button" aria-expanded={detailsOpen} aria-controls={"d-" + n}
                            onClick={() => ui.toggleDetails(n)}
                            sx={{border: 0, bgcolor: "transparent", p: 0, m: 0, textAlign: "left", cursor: "pointer",
                                font: "inherit", fontWeight: 500, color: "inherit", display: "inline-flex", gap: 0.75,
                                alignItems: "baseline", "&:hover .ttl": {color: "status.accent", textDecoration: "underline"}}}>
                            <ExpandMoreIcon sx={{fontSize: 14, color: "text.secondary", alignSelf: "center", ...rotate(detailsOpen)}} />
                            <Box component="span" className="ttl" sx={closed ? {color: "text.secondary", textDecoration: "line-through",
                                textDecorationColor: theme => theme.palette.status.line} : {}}>
                                {issue.title}
                            </Box>
                        </Box>
                    </Box>
                    <Box sx={{display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.5, alignItems: "center"}}>
                        <IssueMeta issue={issue} index={index} extra={otherMilestone} />
                    </Box>
                </Box>
                <Box sx={{"@media (max-width:640px)": {display: "none"}}}>
                    <Avatars logins={issue.assignees} />
                </Box>
            </Box>
            {detailsOpen && <IssueDetails issue={issue} index={index} />}
            {kids.length > 0 &&
                <Box component="ul" id={"k-" + n} hidden={!open}
                    sx={{listStyle: "none", m: 0, ml: "22px", pl: "12px", borderLeft: 2, borderColor: "status.line",
                        "@media (max-width:640px)": {ml: "10px", pl: 1}}}>
                    {kids.map(k => <IssueTreeNode key={k.issue.number} node={k} index={index} parent={issue} ui={ui} />)}
                </Box>}
        </li>
    );
}

export default IssueTreeNode;
