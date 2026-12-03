
import { useState } from "react";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";

import LoginPage from "./LoginPage";
import AssistantPage from "./AssistantPage";
import "./App.css";

function App() {

    const isAuthenticated = useIsAuthenticated();
    const { instance, accounts } = useMsal();

    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [logoutSuccess, setLogoutSuccess] = useState(false);

    const account = instance.getActiveAccount() || accounts[0];

    // Confirmed logout
        const handleLogout = async () => {
        try {
            await instance.logoutPopup({
                account: account
            });

            // Close the confirmation popup
            setShowLogoutConfirm(false);

            // Display the logout success page
            setLogoutSuccess(true);

        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    // Show success page after logout
    if (logoutSuccess) {
        return <LogoutSuccess />;
    }

    // Show login page if user is not authenticated
    if (!isAuthenticated) {
        return <LoginPage />;
    }

    return (
        <div className="app-container">

            <header className="app-header">

                <div className="app-brand">
                    <div className="app-logo">
                        <span>📡</span>
                    </div>

                    <div className="app-brand-text">
                        <h2>Telecom AI</h2>
                        <p>Customer Support Assistant</p>
                    </div>
                </div>

                <div className="header-right">

                    <div className="user-profile">
                        <div className="user-avatar">
                            {account?.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div className="user-details">
                            <span className="user-name">
                                {account?.name || "User"}
                            </span>

                            <span className="user-role">
                                Signed in
                            </span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={() => setShowLogoutConfirm(true)}
                    >
                        ↪ Logout
                    </button>

                </div>

            </header>

            <main className="assistant-container">
                <AssistantPage />
            </main>

            {/* Logout confirmation popup */}
            {showLogoutConfirm && (
                <div className="logout-modal-overlay">

                    <div className="logout-modal">

                        <div className="logout-modal-icon">
                            ↪
                        </div>

                        <h2>Are you sure you want to log out
                            of Telecom AI Assistant?</h2>

                        {/* <p>
                            Are you sure you want to log out
                            of Telecom AI Assistant?
                        </p> */}

                        <div className="logout-modal-actions">

                            <button
                                className="cancel-logout"
                                onClick={() => setShowLogoutConfirm(false)}
                            >
                                No
                            </button>

                            <button
                                className="confirm-logout"
                                onClick={handleLogout}
                            >
                                Yes
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default App;