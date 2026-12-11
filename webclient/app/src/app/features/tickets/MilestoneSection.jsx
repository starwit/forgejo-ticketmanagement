import {Box, IconButton, Link, Paper, Typography} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import React from "react";
import {useTranslation} from "react-i18next";
import {Chip, DueChip, ProgressBar} from "./IssueBadges";
import IssueTreeNode from "./IssueTreeNode";
import {milestoneProgress, percent, responsibleLine} from "./ticketLogic";

/**
 * A milestone with the tree of its root issues.
 * @param {Array} nodes visible root nodes, see milestoneNodes()
 */
function MilestoneSection({milestone, nodes, index, issues, filter, ui}) {
    const {t} = useTranslation();
    const isNone = milestone.id === "none";
    const key = "m" + milestone.id;
    const open = ui.filtering ? true : !ui.collapsed[key];
    const {done, total} = milestoneProgress(milestone, issues);
    const pct = percent(done, total);
    const closed = milestone.state === "closed";
    const responsible = responsibleLine(milestone.description);
    const bodyId = "b-" + milestone.id;

    return (
        <Paper component="section" id={"ms-" + milestone.id} variant="outlined"
            sx={{mb: 1.75, borderRadius: "14px", overflow: "hidden", opacity: closed ? 0.78 : 1, scrollMarginTop: 72}}>
            <Box sx={{display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 14px", alignItems: "center", p: "16px 18px"}}>
                <IconButton size="small" aria-expanded={open} aria-controls={bodyId}
                    aria-label={t("milestone.toggle", {title: milestone.title})} onClick={() => ui.toggleCollapsed(key)}
                    sx={{gridRow: "span 2", border: 1, borderColor: "status.line", bgcolor: "status.sunk"}}>
                    <ExpandMoreIcon fontSize="small" sx={{transition: "transform .15s", transform: open ? "none" : "rotate(-90deg)"}} />
                </IconButton>
                <Typography variant="h2" sx={{display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "baseline"}}>
                    {isNone ? t("milestone.none") : milestone.title}
                    {milestone.htmlUrl &&
                        <Link href={milestone.htmlUrl} target="_blank" rel="noopener noreferrer" sx={{fontSize: 13, fontWeight: 400}}>
                            {t("milestone.openInForgejo")}
                        </Link>}
                </Typography>
                <Box sx={{display: "flex", flexWrap: "wrap", gap: "6px 14px", alignItems: "center", fontSize: 13, color: "text.secondary"}}>
                    <ProgressBar done={done} total={total} color={closed ? "status.closed" : "status.open"}
                        label={t("milestone.percentDone", {pct})} />
                    <span>{t("milestone.progress", {done, total})}</span>
                    {closed && <Chip tone="closed">{t("milestone.closed")}</Chip>}
                    {!isNone && <DueChip date={milestone.dueOn} isOpen={!closed} />}
                </Box>
            </Box>
            {responsible &&
                <Typography sx={{m: "-6px 18px 12px 62px", color: "text.secondary", fontSize: 14, maxWidth: "70ch"}}>
                    {responsible}
                </Typography>}
            <Box id={bodyId} hidden={!open} sx={{borderTop: 1, borderColor: "status.line", p: "6px 10px 10px"}}>
                {nodes.length ?
                    <Box component="ul" sx={{listStyle: "none", m: 0, p: 0}}>
                        {nodes.map(node => <IssueTreeNode key={node.issue.number} node={node} index={index} ui={ui} />)}
                    </Box> :
                    <Typography sx={{color: "text.secondary", fontSize: 14, p: "10px 12px"}}>
                        {filter.status === "open" ? t("milestone.empty.open") : t("milestone.empty.matching")}
                    </Typography>}
            </Box>
        </Paper>
    );
}

export default MilestoneSection;
