import {CssBaseline} from "@mui/material";
import React from "react";
import ErrorHandler from "./errorHandler/ErrorHandler.jsx";
import MainContentRouter from "./MainContentRouter";

function App() {
    return (
        <React.Fragment>
            <ErrorHandler>
                <CssBaseline />
                <MainContentRouter />
            </ErrorHandler>
        </React.Fragment>
    );
}

export default App;
