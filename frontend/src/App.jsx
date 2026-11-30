import { useIsAuthenticated, useMsal } from "@azure/msal-react";

import LoginPage from "./LoginPage";
import AssistantPage from "./AssistantPage";

function App() {

    const isAuthenticated = useIsAuthenticated();
    const { instance, accounts } = useMsal();

    console.log("Is authenticated:", isAuthenticated);
    console.log("Accounts:", accounts);
    console.log("Active account:", instance.getActiveAccount());

    const handleLogout = () => {
        instance.logoutPopup({
            mainWindowRedirectUri: "/"
        });
    };

    if (!isAuthenticated) {
        return <LoginPage />;
    }

    return (
        <div>
            <div className="user-header">
                <span>
                    Welcome, {accounts[0]?.name || "User"}
                </span>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <AssistantPage />
        </div>
    );
}

export default App;