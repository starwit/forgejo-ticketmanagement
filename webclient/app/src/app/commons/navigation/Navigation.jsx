import {AppBar, Box, Link, Toolbar, Typography} from "@mui/material";
import ViewTimelineIcon from "@mui/icons-material/ViewTimeline";
import React from "react";
import {useTranslation} from "react-i18next";
import {Link as RouterLink} from "react-router-dom";
import NavigationStyles from "./NavigationStyles";

function Navigation(props) {
    const {t} = useTranslation();

    return (
        <Box sx={theme => ({minHeight: "100%", ...NavigationStyles.contentSpacer(theme)})}>
            <AppBar position="static" color="primary" elevation={0}>
                <Toolbar variant="dense">
                    <Link component={RouterLink} to="/" color="inherit" underline="none"
                        sx={{display: "flex", alignItems: "center", gap: 1}}>
                        <ViewTimelineIcon />
                        <Typography variant="h6" component="span" sx={{fontWeight: 700}}>
                            {t("app.title")}
                        </Typography>
                    </Link>
                </Toolbar>
            </AppBar>
            <Box component="main">
                {props.children}
            </Box>
        </Box>
    );
}

export default Navigation;
