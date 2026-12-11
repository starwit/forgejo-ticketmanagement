import {createTheme} from "@mui/material";

const ColorTheme = createTheme({
    palette: {
        mode: "light",
        primary: {
            main: "#0B3954",
            contrastText: "#fff"
        },
        secondary: {
            main: "#FF8552",
            contrastText: "#000"
        },
        background: {
            default: "#f1f1f1",
            paper: "#fff"
        },
        // colors of ticket and milestone states
        status: {
            open: "#17845a",
            closed: "#7a5cc0",
            over: "#c2333a",
            soon: "#a86a12",
            accent: "#2c55c9",
            muted: "#5d6879",
            line: "#d6dce5",
            sunk: "#f6f8fb"
        }
    },

    mixins: {
        toolbar: {
            minHeight: 48
        }
    },

    typography: {
        fontFamily: "Lato, sans-serif",
        fontSize: 15,
        h1: {
            fontSize: "1.8rem",
            fontWeight: 400,
            textTransform: "uppercase"
        },
        h2: {
            fontSize: "1.15rem",
            fontWeight: 700
        },
        h5: {
            fontSize: "1.2rem"
        },
        h6: {
            fontSize: "1.1rem",
            fontWeight: 700
        }
    },

    shape: {
        borderRadius: 0
    }
});

export default ColorTheme;
