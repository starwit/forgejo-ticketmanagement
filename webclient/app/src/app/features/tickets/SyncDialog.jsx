import {
    Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
    InputAdornment, TextField, Typography
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import React, {useEffect, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import RepositoryRest from "../../services/RepositoryRest";

/** Loads tickets from Forgejo, optionally with an access token for private repositories. */
function SyncDialog({open, repository, onClose, onSynced, onRepositoryChanged}) {
    const {t} = useTranslation();
    const repositoryRest = useMemo(() => new RepositoryRest(), []);
    const [token, setToken] = useState("");
    const [showToken, setShowToken] = useState(false);
    const [remember, setRemember] = useState(false);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        if (open) {
            setToken("");
            setStatus(null);
            setRemember(false);
        }
    }, [open]);

    function load() {
        setBusy(true);
        setStatus({text: t("sync.loading", {name: repository.fullName})});
        repositoryRest.sync(repository.id, token.trim(), remember).then(response => {
            setBusy(false);
            setStatus({text: t("sync.done", {issues: response.data.issues, milestones: response.data.milestones})});
            onSynced(response.data);
        }).catch(error => {
            setBusy(false);
            const key = error?.response?.data?.messageKey;
            setStatus({error: true, text: t(key || "sync.failed")});
        });
    }

    function forgetToken() {
        repositoryRest.forgetToken(repository.id).then(response => {
            setStatus({text: t("sync.tokenForgotten")});
            onRepositoryChanged(response.data);
        });
    }

    if (!repository) return null;
    const tokenSettingsUrl = repository.demo ? null : repository.instanceUrl + "/user/settings/applications";

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="sync-dialog-title">
            <DialogTitle id="sync-dialog-title">{t("sync.title")}</DialogTitle>
            <DialogContent dividers>
                {repository.demo ?
                    <Typography sx={{color: "text.secondary"}}>{t("sync.demo")}</Typography> :
                    <>
                        <Typography sx={{color: "text.secondary", fontSize: 14, mb: 2}}>
                            {t("sync.description", {name: repository.fullName, instance: repository.instanceUrl})}
                        </Typography>
                        <TextField fullWidth size="small" label={t("sync.token")} value={token}
                            type={showToken ? "text" : "password"} autoComplete="off"
                            onChange={e => setToken(e.target.value)}
                            helperText={repository.hasToken ? t("sync.token.stored") : t("sync.token.hint")}
                            slotProps={{
                                htmlInput: {spellCheck: false},
                                input: {
                                    endAdornment: <InputAdornment position="end">
                                        <IconButton size="small" aria-label={t(showToken ? "sync.token.hide" : "sync.token.show")}
                                            aria-pressed={showToken} onClick={() => setShowToken(s => !s)}>
                                            {showToken ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                        </IconButton>
                                    </InputAdornment>
                                }
                            }} />
                        <FormControlLabel sx={{mt: 1}} label={t("sync.remember")}
                            control={<Checkbox size="small" checked={remember} disabled={!token.trim()}
                                onChange={e => setRemember(e.target.checked)} />} />
                        <Typography sx={{color: "text.secondary", fontSize: 13}}>
                            {t("sync.remember.hint")}{" "}
                            {tokenSettingsUrl &&
                                <a href={tokenSettingsUrl} target="_blank" rel="noopener noreferrer">{t("sync.token.create")}</a>}
                        </Typography>
                    </>}
                <Box role="status" sx={{mt: 2, minHeight: "1.5em", fontWeight: 500, color: status?.error ? "status.over" : "text.primary"}}>
                    {status?.text}
                </Box>
            </DialogContent>
            <DialogActions sx={{justifyContent: "space-between", px: 3}}>
                <Box>
                    {repository.hasToken &&
                        <Button onClick={forgetToken} disabled={busy}>{t("sync.forgetToken")}</Button>}
                </Box>
                <Box sx={{display: "flex", gap: 1}}>
                    <Button onClick={onClose}>{t("button.close")}</Button>
                    <Button variant="contained" onClick={load} disabled={busy}>
                        {busy ? t("sync.busy") : t("sync.start")}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}

export default SyncDialog;
