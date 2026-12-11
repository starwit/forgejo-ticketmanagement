import {Box, Paper, Typography} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import {fmtDate, fmtDateAuto} from "./format";
import {roadmapLayout, startOfToday} from "./ticketLogic";

/** Timeline of the open milestones by due date. */
function Roadmap({milestones, onSelect}) {
    const {t, i18n} = useTranslation();
    const today = startOfToday();
    const layout = roadmapLayout(milestones, today);
    if (!layout) return null;

    return (
        <Paper variant="outlined" component="section" aria-label={t("roadmap.aria")}
            sx={{borderRadius: "14px", p: "18px 22px 10px", mb: 2.25}}>
            <Typography variant="h2" sx={{fontSize: 15, mb: 0.5}}>{t("roadmap.title")}</Typography>
            <Typography sx={{color: "text.secondary", fontSize: 13}}>{t("roadmap.hint")}</Typography>
            <Box sx={{overflowX: "auto"}}>
                <Box sx={{position: "relative", height: 118, minWidth: 560, m: "6px 8px 0"}}>
                    <Box sx={{position: "absolute", left: 0, right: 0, top: 52, height: 4, borderRadius: 4, bgcolor: "status.line"}} />
                    <Box sx={{position: "absolute", left: 0, top: 52, height: 4, borderRadius: 4, bgcolor: "status.muted",
                        opacity: 0.45, width: layout.todayPct + "%"}} />
                    <Box sx={{position: "absolute", top: 30, width: 2, height: 48, bgcolor: "text.primary",
                        transform: "translateX(-1px)", left: layout.todayPct + "%"}}>
                        <Box component="span" sx={{position: "absolute", top: -22, left: "50%", transform: "translateX(-50%)",
                            fontSize: 12, fontWeight: 700, whiteSpace: "nowrap"}}>
                            {t("roadmap.today")}
                        </Box>
                    </Box>
                    {layout.stops.map(s => {
                        const m = s.milestone;
                        const dateLabel = (s.over ? t("roadmap.overdue") + ", " : "") + fmtDateAuto(s.due, i18n.language, today);
                        return (
                            <Box component="button" type="button" key={m.id} onClick={() => onSelect(m)}
                                title={t("roadmap.stop.title", {title: m.title, pct: s.pct})}
                                aria-label={t("roadmap.stop.aria", {title: m.title, pct: s.pct, date: fmtDate(s.due, i18n.language, true)})}
                                sx={theme => ({
                                    position: "absolute", top: s.up ? "-2px" : "40px", left: s.leftPct + "%",
                                    transform: "translateX(-50%)", bgcolor: "transparent", border: 0, p: 0, cursor: "pointer",
                                    display: "flex", flexDirection: s.up ? "column-reverse" : "column", alignItems: "center",
                                    width: 130, font: "inherit", color: "inherit",
                                    "&:hover .lab": {color: theme.palette.status.accent},
                                    "& .ring": {
                                        width: 28, height: 28, borderRadius: "50%", display: "grid", placeItems: "center",
                                        mt: s.up ? "4px" : 0,
                                        background: `conic-gradient(${s.over ? theme.palette.status.over : theme.palette.status.open} ` +
                                            `${s.pct}%, ${theme.palette.status.line} 0)`,
                                        "&::after": {content: "\"\"", width: 16, height: 16, borderRadius: "50%",
                                            bgcolor: theme.palette.background.paper}
                                    }
                                })}>
                                <span className="ring" />
                                <Box component="span" className="lab" sx={{mt: s.up ? 0 : "6px", fontSize: 12.5, fontWeight: 700,
                                    lineHeight: 1.25, maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>
                                    {m.title}
                                </Box>
                                <Box component="span" sx={{fontSize: 11.5, color: "text.secondary"}}>{dateLabel}</Box>
                            </Box>
                        );
                    })}
                </Box>
            </Box>
        </Paper>
    );
}

export default Roadmap;
