import {Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography} from "@mui/material";
import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";

const EMPTY = {instanceUrl: "https://codeberg.org", fullName: "", accessToken: ""};
const NAME = /^[\w.-]+\/[\w.-]+$/;
const URL = /^https?:\/\/[^\s/]+(\/\S*)?$/;

/**
 * Add or edit a repository. The repository is entered as "owner/name"; a
 * pasted repository URL is split automatically.
 */
function RepositoryDialog({open, repository, onClose, onSave}) {
    const {t} = useTranslation();
    const [form, setForm] = useState(EMPTY);
    const [touched, setTouched] = useState(false);

    useEffect(() => {
        if (open) {
            setTouched(false);
            setForm(repository ?
                {instanceUrl: repository.instanceUrl, fullName: repository.fullName, accessToken: ""} :
                EMPTY);
        }
    }, [open, repository]);

    function onNameChange(value) {
        // accept a pasted URL like https://codeberg.org/owner/name
        const m = value.trim().match(/^(https?:\/\/[^/\s]+)\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?(?:[?#].*)?$/);
        if (m) {
            setForm(f => ({...f, instanceUrl: m[1], fullName: m[2] + "/" + m[3]}));
        } else {
            setForm(f => ({...f, fullName: value}));
        }
    }

    const urlValid = URL.test(form.instanceUrl.trim());
    const nameValid = NAME.test(form.fullName.trim().replace(/^\/+|\/+$/g, ""));

    function save() {
        setTouched(true);
        if (!urlValid || !nameValid) return;
        const [owner, name] = form.fullName.trim().replace(/^\/+|\/+$/g, "").split("/");
        onSave({
            ...(repository ? {id: repository.id} : {}),
            instanceUrl: form.instanceUrl.trim().replace(/\/+$/, ""),
            owner,
            name,
            accessToken: form.accessToken.trim() || null
        });
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="repo-dialog-title">
            <DialogTitle id="repo-dialog-title">
                {repository ? t("repository.dialog.editTitle") : t("repository.dialog.createTitle")}
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2}>
                    <Typography sx={{color: "text.secondary", fontSize: 14}}>{t("repository.dialog.description")}</Typography>
                    <TextField size="small" label={t("repository.instanceUrl")} value={form.instanceUrl} autoComplete="off"
                        onChange={e => setForm(f => ({...f, instanceUrl: e.target.value}))}
                        error={touched && !urlValid} helperText={t("repository.instanceUrl.hint")} />
                    <TextField size="small" label={t("repository.fullName")} value={form.fullName} autoComplete="off" autoFocus
                        placeholder="Human-In-Command/DynamicLab"
                        onChange={e => onNameChange(e.target.value)}
                        error={touched && !nameValid} helperText={t("repository.fullName.hint")} />
                    <TextField size="small" type="password" label={t("repository.accessToken")} value={form.accessToken}
                        autoComplete="off" onChange={e => setForm(f => ({...f, accessToken: e.target.value}))}
                        helperText={repository?.hasToken ? t("repository.accessToken.keep") : t("repository.accessToken.hint")} />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{t("button.cancel")}</Button>
                <Button variant="contained" onClick={save}>{t("button.save")}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default RepositoryDialog;
