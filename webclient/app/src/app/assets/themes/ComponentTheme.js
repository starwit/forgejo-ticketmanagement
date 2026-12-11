import {createTheme} from "@mui/material";
import ColorTheme from "./ColorTheme";

const ComponentTheme = createTheme(ColorTheme,
    {
        components: {
            MuiCard: {
                defaultProps: {
                    elevation: 2
                }
            },
            MuiFab: {
                defaultProps: {
                    color: "secondary"
                }
            },
            MuiStack: {
                defaultProps: {
                    spacing: 2
                }
            },
            MuiIconButton: {
                defaultProps: {
                    color: "inherit"
                }
            },
            MuiButton: {
                defaultProps: {
                    disableElevation: true
                }
            },
            MuiDialogTitle: {
                styleOverrides: {
                    root: {
                        paddingTop: "10px",
                        paddingBottom: "10px",
                        marginBottom: "2px"
                    }
                }
            }
        }
    });
export default ComponentTheme;
