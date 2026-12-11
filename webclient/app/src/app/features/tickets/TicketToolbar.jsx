import {Box, Checkbox, FormControlLabel, MenuItem, TextField, ToggleButton, ToggleButtonGroup} from "@mui/material";
import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {NO_ASSIGNEE} from "./ticketLogic";

/** Search and filters, sticky on top while scrolling. */
function TicketToolbar({filter, setFilter, options, showClosedMs, setShowClosedMs}) {
    const {t} = useTranslation();
    const [q, setQ] = useState(filter.q);

    // debounce the search input
    useEffect(() => {
        const timer = setTimeout(() => setFilter(f => ({...f, q})), 120);
        return () => clearTimeout(timer);
    }, [q, setFilter]);

    const select = {minWidth: 160, maxWidth: 220, bgcolor: "background.paper"};

    return (
        <Box sx={{display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center", mb: 2, position: "sticky", top: 0,
            zIndex: 5, bgcolor: "background.default", py: 1.25}}>
            <TextField size="small" type="search" value={q} onChange={e => setQ(e.target.value)}
                placeholder={t("filter.search.placeholder")} slotProps={{htmlInput: {"aria-label": t("filter.search.aria")}}}
                sx={{flex: "1 1 220px", minWidth: 180, bgcolor: "background.paper"}} />
            <ToggleButtonGroup size="small" exclusive value={filter.status} aria-label={t("filter.status.aria")}
                onChange={(e, v) => v && setFilter(f => ({...f, status: v}))} sx={{bgcolor: "background.paper"}}>
                <ToggleButton value="open">{t("filter.status.open")}</ToggleButton>
                <ToggleButton value="all">{t("filter.status.all")}</ToggleButton>
                <ToggleButton value="closed">{t("filter.status.closed")}</ToggleButton>
            </ToggleButtonGroup>
            <TextField select size="small" value={filter.label} sx={select}
                onChange={e => setFilter(f => ({...f, label: e.target.value}))}
                slotProps={{select: {displayEmpty: true, inputProps: {"aria-label": t("filter.label.aria")}}}}>
                <MenuItem value="">{t("filter.label.all")}</MenuItem>
                {options.labels.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </TextField>
            <TextField select size="small" value={filter.assignee} sx={select}
                onChange={e => setFilter(f => ({...f, assignee: e.target.value}))}
                slotProps={{select: {displayEmpty: true, inputProps: {"aria-label": t("filter.assignee.aria")}}}}>
                <MenuItem value="">{t("filter.assignee.all")}</MenuItem>
                {options.unassigned && <MenuItem value={NO_ASSIGNEE}>{t("filter.assignee.none")}</MenuItem>}
                {options.people.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>
            <FormControlLabel sx={{color: "text.secondary", mr: 0}}
                control={<Checkbox size="small" checked={showClosedMs} onChange={e => setShowClosedMs(e.target.checked)} />}
                label={t("filter.closedMilestones")} />
        </Box>
    );
}

export default TicketToolbar;
