import {Box, Button, Container, Link, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import React, {useCallback, useEffect, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {Link as RouterLink, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import LoadingSpinner from "../../commons/loadingSpinner/LoadingSpinner";
import RepositoryRest from "../../services/RepositoryRest";
import {fmtDateTime} from "./format";
import IssueBoard from "./IssueBoard";
import IssueDetailDialog from "./IssueDetailDialog";
import MilestoneSection from "./MilestoneSection";
import Roadmap from "./Roadmap";
import SyncDialog from "./SyncDialog";
import TicketToolbar from "./TicketToolbar";
import useCollapsedState from "./useCollapsedState";
import {
    boardColumns, buildIndex, filterOptions, isFiltering, milestoneNodes, milestoneOrder, NO_ASSIGNEE, rootsByMilestone,
    startOfToday
} from "./ticketLogic";

const NONE_MILESTONE = {id: "none", title: "", description: "", state: "open", dueOn: null, openIssues: 0, closedIssues: 0};

/** Milestones and tickets of one repository: roadmap, hierarchy and board. */
function TicketOverview() {
    const {t, i18n} = useTranslation();
    const {repositoryId} = useParams();
    const repositoryRest = useMemo(() => new RepositoryRest(), []);

    const [overview, setOverview] = useState(null);
    const [syncing, setSyncing] = useState(false);
    const [syncOpen, setSyncOpen] = useState(false);
    const [filter, setFilter] = useState({q: "", status: "open", label: "", assignee: ""});
    const [showClosedMs, setShowClosedMs] = useState(false);
    const [view, setView] = useState("tree");
    const [boardBy, setBoardBy] = useState("status");
    const [details, setDetails] = useState({});
    const [cardIssue, setCardIssue] = useState(null);
    const {collapsed, setCollapsed, toggle, expand} = useCollapsedState(repositoryId);

    const reload = useCallback(() => repositoryRest.overview(repositoryId).then(response => setOverview(response.data)),
        [repositoryRest, repositoryId]);

    useEffect(() => {
        reload();
    }, [reload]);

    const index = useMemo(() => buildIndex(overview), [overview]);
    const issues = useMemo(() => overview?.issues || [], [overview]);
    const options = useMemo(() => filterOptions(issues), [issues]);

    // drop filter values that no longer exist after a reload
    useEffect(() => {
        setFilter(f => {
            const label = options.labels.includes(f.label) ? f.label : "";
            const assignee = options.people.includes(f.assignee) || (f.assignee === NO_ASSIGNEE && options.unassigned) ?
                f.assignee : "";
            return label === f.label && assignee === f.assignee ? f : {...f, label, assignee};
        });
    }, [options]);

    function quickSync() {
        setSyncing(true);
        repositoryRest.sync(repositoryId).then(response => {
            setSyncing(false);
            toast.success(t("sync.done", {issues: response.data.issues, milestones: response.data.milestones}));
            reload();
        }).catch(error => {
            setSyncing(false);
            const key = error?.response?.data?.messageKey;
            if (key === "error.forgejo.notfound" || key === "error.forgejo.unauthorized" || key === "error.forgejo.forbidden") {
                setSyncOpen(true);
            }
        });
    }

    if (!overview) {
        return <LoadingSpinner message={t("tickets.loading")} />;
    }

    const repo = overview.repository;
    const hasData = issues.length > 0;
    const filtering = isFiltering(filter);
    const ui = {
        filtering,
        collapsed,
        toggleCollapsed: toggle,
        details,
        toggleDetails: n => setDetails(d => ({...d, [n]: !d[n]}))
    };

    function expandAll() {
        setCollapsed({});
    }

    function collapseAll() {
        const c = {mnone: true};
        index.milestones.forEach((m, id) => {
            c["m" + id] = true;
        });
        issues.forEach(i => {
            c["i" + i.number] = true;
        });
        setCollapsed(c);
    }

    function jumpToMilestone(m) {
        expand("m" + m.id);
        setView("tree");
        setTimeout(() => document.getElementById("ms-" + m.id)?.scrollIntoView({behavior: "smooth", block: "start"}), 50);
    }

    function renderTree() {
        const groups = rootsByMilestone(issues, index.milestones);
        const list = [...index.milestones.values()]
            .filter(m => showClosedMs || m.state === "open")
            .sort(milestoneOrder);
        if (groups.has("none")) list.push(NONE_MILESTONE);
        const sections = list
            .map(m => ({milestone: m, nodes: milestoneNodes(groups.get(m.id), index, filter)}))
            .filter(s => !filtering || s.nodes.length);
        if (!sections.length) {
            return <Typography sx={{color: "text.secondary", textAlign: "center", p: 4}}>{t("tickets.noResults")}</Typography>;
        }
        return sections.map(s => <MilestoneSection key={s.milestone.id} milestone={s.milestone} nodes={s.nodes} index={index}
            issues={issues} filter={filter} ui={ui} />);
    }

    function renderBoard() {
        const {columns, scope} = boardColumns(issues, index.milestones, filter, boardBy, showClosedMs, startOfToday());
        return <IssueBoard columns={columns} scope={scope} boardBy={boardBy} index={index} onOpen={setCardIssue} />;
    }

    const boardScope = view === "board" && boardBy === "status" ? boardColumns(issues, index.milestones, filter, boardBy,
        showClosedMs, startOfToday()).scope : null;
    const subtitle = repo.demo ? t("tickets.demo.subtitle") :
        t("tickets.syncedAt", {date: fmtDateTime(repo.lastSyncedAt, i18n.language) || t("tickets.syncedAt.never")});

    return (
        <Container maxWidth="lg" sx={{pt: 3.5, pb: 8, px: {xs: 1.5, sm: 2.5}}}>
            <Link component={RouterLink} to="/" underline="hover"
                sx={{display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: 14, mb: 1}}>
                <ArrowBackIcon sx={{fontSize: 16}} />{t("tickets.back")}
            </Link>
            <Box component="header" sx={{display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "12px 20px",
                justifyContent: "space-between", mb: 2.75}}>
                <Box>
                    <Typography variant="h1">{repo.demo ? t("repository.demo.title") : repo.fullName}</Typography>
                    <Typography sx={{mt: 0.75, color: "text.secondary", fontSize: 14}}>
                        {subtitle}
                        {repo.htmlUrl && <> · <Link href={repo.htmlUrl} target="_blank" rel="noopener noreferrer">
                            {t("repository.openInForgejo")}</Link></>}
                    </Typography>
                </Box>
                <Box sx={{display: "flex", gap: 1, flexWrap: "wrap"}}>
                    {hasData && view === "tree" && <>
                        <Button size="small" variant="outlined" onClick={expandAll}>{t("tickets.expandAll")}</Button>
                        <Button size="small" variant="outlined" onClick={collapseAll}>{t("tickets.collapseAll")}</Button>
                    </>}
                    <Button size="small" variant="outlined" onClick={quickSync} disabled={syncing}>
                        {syncing ? t("sync.busy") : t("tickets.reload")}
                    </Button>
                    <Button size="small" variant="contained" onClick={() => setSyncOpen(true)}>{t("tickets.update")}</Button>
                </Box>
            </Box>

            {!hasData ?
                <Box sx={{bgcolor: "background.paper", border: "1px dashed", borderColor: "status.line", borderRadius: "14px",
                    p: "40px 28px", textAlign: "center"}}>
                    <Typography variant="h2" sx={{fontSize: 21, mb: 1}}>{t("tickets.empty.title")}</Typography>
                    <Typography sx={{color: "text.secondary", maxWidth: "52ch", mx: "auto", mb: 2.25}}>
                        {t("tickets.empty.text", {name: repo.fullName})}
                    </Typography>
                    <Box sx={{display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap"}}>
                        <Button variant="contained" onClick={quickSync} disabled={syncing}>
                            {syncing ? t("sync.busy") : t("tickets.empty.load")}
                        </Button>
                        <Button variant="outlined" onClick={() => setSyncOpen(true)}>{t("tickets.empty.withToken")}</Button>
                    </Box>
                </Box> :
                <>
                    <Roadmap milestones={index.milestones} onSelect={jumpToMilestone} />
                    <TicketToolbar filter={filter} setFilter={setFilter} options={options}
                        showClosedMs={showClosedMs} setShowClosedMs={setShowClosedMs} />
                    <Box sx={{display: "flex", flexWrap: "wrap", gap: "10px 16px", alignItems: "center", mt: -0.5, mb: 1.75}}>
                        <ToggleButtonGroup size="small" exclusive value={view} aria-label={t("view.aria")}
                            onChange={(e, v) => v && setView(v)} sx={{bgcolor: "background.paper"}}>
                            <ToggleButton value="tree">{t("view.tree")}</ToggleButton>
                            <ToggleButton value="board">{t("view.board")}</ToggleButton>
                        </ToggleButtonGroup>
                        {view === "board" &&
                            <TextField select size="small" label={t("view.boardBy")} value={boardBy}
                                onChange={e => setBoardBy(e.target.value)} sx={{minWidth: 200, bgcolor: "background.paper"}}>
                                <MenuItem value="status">{t("view.boardBy.status")}</MenuItem>
                                <MenuItem value="milestone">{t("view.boardBy.milestone")}</MenuItem>
                                <MenuItem value="assignee">{t("view.boardBy.assignee")}</MenuItem>
                            </TextField>}
                        {view === "board" && boardBy === "status" &&
                            <Typography sx={{fontSize: 13, color: "text.secondary", flex: "1 1 300px"}}>
                                {boardScope ? t("view.board.hint.scope", {scope: boardScope}) : t("view.board.hint.noScope")}
                            </Typography>}
                    </Box>
                    {view === "board" ? renderBoard() : renderTree()}
                </>}

            <IssueDetailDialog issue={cardIssue} index={index} onClose={() => setCardIssue(null)} />
            <SyncDialog open={syncOpen} repository={repo} onClose={() => setSyncOpen(false)}
                onSynced={() => {
                    setSyncOpen(false);
                    reload();
                }}
                onRepositoryChanged={r => setOverview(o => ({...o, repository: r}))} />
        </Container>
    );
}

export default TicketOverview;
