import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle} from "@mui/material";
import React from "react";
import {useTranslation} from "react-i18next";
import IssueDetails from "./IssueDetails";

function IssueDetailDialog({issue, index, onClose}) {
    const {t} = useTranslation();
    return (
        <Dialog open={!!issue} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="issue-dialog-title">
            {issue && <>
                <DialogTitle id="issue-dialog-title" sx={{display: "flex", gap: 1.25, alignItems: "baseline"}}>
                    <Box component="span" sx={{color: "text.secondary"}}>#{issue.number}</Box>
                    <span>{issue.title}</span>
                </DialogTitle>
                <DialogContent dividers>
                    <IssueDetails issue={issue} index={index} embedded />
                </DialogContent>
            </>}
            <DialogActions>
                <Button onClick={onClose}>{t("button.close")}</Button>
            </DialogActions>
        </Dialog>
    );
}

export default IssueDetailDialog;
