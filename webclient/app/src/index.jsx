import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./app/App";
import {HashRouter as Router} from "react-router-dom";
import "./localization/i18n";
import {ToastContainer} from "react-toastify";
import MainTheme from "./app/assets/themes/MainTheme";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <Router>
        <MainTheme>
            <App />
        </MainTheme>
        <ToastContainer
            position="bottom-left"
            closeOnClick
            limit={1}
            pauseOnFocusLoss
            draggable={false}
            theme="colored"
            style={{zIndex: 100000}}
        />
    </Router>
);
