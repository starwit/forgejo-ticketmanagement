import {Box, Button, Card, CardActionArea, CardActions, CardContent, IconButton, Tooltip, Typography} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LockIcon from "@mui/icons-material/Lock";
import SyncIcon from "@mui/icons-material/Sync";
import React from "react";
import {useTranslation} from "react-i18next";
import {useNavigate} from "react-router-dom";
import {fmtDateTime} from "../tickets/format";

function RepositoryCard({repository, syncing, onSync, onEdit, onDelete}) {
    const {t, i18n} = useTranslation();
    const navigate = useNavigate();
    const synced = fmtDateTime(repository.lastSyncedAt, i18n.language);

    return (
        <Card variant="outlined" sx={{borderRadius: "14px", height: "100%", display: "flex", flexDirection: "column"}}>
            <CardActionArea onClick={() => navigate("/repository/" + repository.id)} sx={{flexGrow: 1, alignItems: "flex-start"}}>
                <CardContent>
                    <Typography variant="h2" sx={{display: "flex", gap: 1, alignItems: "center", wordBreak: "break-word"}}>
                        {repository.demo ? t("repository.demo.title") : repository.fullName}
                        {repository.hasToken &&
                            <Tooltip title={t("repository.hasToken")}><LockIcon sx={{fontSize: 16, color: "text.secondary"}} /></Tooltip>}
                    </Typography>
                    <Typography sx={{color: "text.secondary", fontSize: 13, mb: 1.5}}>
                        {repository.demo ? t("repository.demo.subtitle") : repository.instanceUrl}
                    </Typography>
                    <Box sx={{display: "flex", gap: 2, flexWrap: "wrap", fontSize: 14}}>
                        <span>{t("repository.openIssues", {count: repository.openIssueCount})}</span>
                        <span>{t("repository.issues", {count: repository.issueCount})}</span>
                        <span>{t("repository.milestones", {count: repository.milestoneCount})}</span>
                    </Box>
                    <Typography sx={{color: "text.secondary", fontSize: 13, mt: 1}}>
                        {synced ? t("repository.syncedAt", {date: synced}) : t("repository.neverSynced")}
                    </Typography>
                </CardContent>
            </CardActionArea>
            <CardActions sx={{justifyContent: "space-between"}}>
                <Button size="small" startIcon={<SyncIcon />} disabled={syncing} onClick={() => onSync(repository)}>
                    {syncing ? t("sync.busy") : t("repository.sync")}
                </Button>
                <Box>
                    {!repository.demo &&
                        <Tooltip title={t("button.update")}>
                            <IconButton size="small" aria-label={t("button.update")} onClick={() => onEdit(repository)}>
                                <EditIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>}
                    <Tooltip title={t("button.delete")}>
                        <IconButton size="small" aria-label={t("button.delete")} onClick={() => onDelete(repository)}>
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </CardActions>
        </Card>
    );
}

export default RepositoryCard;
