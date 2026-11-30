import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { MsalProvider } from "@azure/msal-react";
import { msalInstance } from "./authconfig";

async function initializeApp() {

    await msalInstance.initialize();

    ReactDOM.createRoot(
        document.getElementById("root")
    ).render(
        <React.StrictMode>
            <MsalProvider instance={msalInstance}>
                <App />
            </MsalProvider>
        </React.StrictMode>
    );
}

initializeApp();