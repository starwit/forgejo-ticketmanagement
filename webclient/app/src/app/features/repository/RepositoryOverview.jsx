import {
    Box, Button, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Grid, Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import React, {useCallback, useEffect, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import LoadingSpinner from "../../commons/loadingSpinner/LoadingSpinner";
import RepositoryRest from "../../services/RepositoryRest";
import RepositoryCard from "./RepositoryCard";
import RepositoryDialog from "./RepositoryDialog";

/** Start page: all configured repositories. */
function RepositoryOverview() {
    const {t} = useTranslation();
    const navigate = useNavigate();
    const repositoryRest = useMemo(() => new RepositoryRest(), []);
    const [repositories, setRepositories] = useState(null);
    const [dialog, setDialog] = useState({open: false, repository: null});
    const [toDelete, setToDelete] = useState(null);
    const [syncing, setSyncing] = useState({});

    const reload = useCallback(() => repositoryRest.findAll().then(response => setRepositories(response.data)),
        [repositoryRest]);

    useEffect(() => {
        reload();
    }, [reload]);

    function save(entity) {
        const request = entity.id ? repositoryRest.update(entity) : repositoryRest.create(entity);
        request.then(response => {
            setDialog({open: false, repository: null});
            if (entity.id) {
                reload();
            } else {
                // new repository: go straight to its overview and load the tickets there
                navigate("/repository/" + response.data.id);
            }
        });
    }

    function sync(repository) {
        setSyncing(s => ({...s, [repository.id]: true}));
        repositoryRest.sync(repository.id).then(response => {
            toast.success(t("sync.done", {issues: response.data.issues, milestones: response.data.milestones}));
            reload();
        }).finally(() => setSyncing(s => ({...s, [repository.id]: false})));
    }

    function confirmDelete() {
        repositoryRest.delete(toDelete.id).then(() => {
            setToDelete(null);
            reload();
        });
    }

    function createDemo() {
        repositoryRest.createDemo().then(response => navigate("/repository/" + response.data.id));
    }

    if (!repositories) {
        return <LoadingSpinner message={t("repositories.loading")} />;
    }

    return (
        <Container maxWidth="lg" sx={{pt: 3.5, pb: 8, px: {xs: 1.5, sm: 2.5}}}>
            <Box component="header" sx={{display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "12px 20px",
                justifyContent: "space-between", mb: 3}}>
                <Box>
                    <Typography variant="h1">{t("repositories.title")}</Typography>
                    <Typography sx={{mt: 0.75, color: "text.secondary", fontSize: 14}}>{t("repositories.subtitle")}</Typography>
                </Box>
                {repositories.length > 0 &&
                    <Box sx={{display: "flex", gap: 1, flexWrap: "wrap"}}>
                        <Button size="small" variant="outlined" onClick={createDemo}>{t("repositories.demo")}</Button>
                        <Button size="small" variant="contained" startIcon={<AddIcon />}
                            onClick={() => setDialog({open: true, repository: null})}>
                            {t("repositories.add")}
                        </Button>
                    </Box>}
            </Box>

            {repositories.length === 0 ?
                <Box sx={{bgcolor: "background.paper", border: "1px dashed", borderColor: "status.line", borderRadius: "14px",
                    p: "40px 28px", textAlign: "center"}}>
                    <Typography variant="h2" sx={{fontSize: 21, mb: 1}}>{t("repositories.empty.title")}</Typography>
                    <Typography sx={{color: "text.secondary", maxWidth: "56ch", mx: "auto", mb: 2.25}}>
                        {t("repositories.empty.text")}
                    </Typography>
                    <Box sx={{display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap"}}>
                        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({open: true, repository: null})}>
                            {t("repositories.add")}
                        </Button>
                        <Button variant="outlined" onClick={createDemo}>{t("repositories.demo")}</Button>
                    </Box>
                </Box> :
                <Grid container spacing={2}>
                    {repositories.map(r => (
                        <Grid key={r.id} size={{xs: 12, sm: 6, md: 4}}>
                            <RepositoryCard repository={r} syncing={!!syncing[r.id]} onSync={sync}
                                onEdit={repository => setDialog({open: true, repository})} onDelete={setToDelete} />
                        </Grid>
                    ))}
                </Grid>}

            <RepositoryDialog open={dialog.open} repository={dialog.repository} onSave={save}
                onClose={() => setDialog({open: false, repository: null})} />

            <Dialog open={!!toDelete} onClose={() => setToDelete(null)} aria-labelledby="delete-dialog-title">
                <DialogTitle id="delete-dialog-title">{t("repository.delete.title")}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {toDelete && t("repository.delete.message", {name: toDelete.demo ? t("repository.demo.title") : toDelete.fullName})}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setToDelete(null)}>{t("button.cancel")}</Button>
                    <Button color="error" variant="contained" onClick={confirmDelete}>{t("button.delete")}</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}

export default RepositoryOverview;
