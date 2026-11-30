
import { useState } from "react";
import { useMsal } from "@azure/msal-react";

function LoginPage() {

    const { instance } = useMsal();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await instance.loginPopup({
            scopes: ["openid", "profile"]
        });

        console.log("Login successful:", response);

        instance.setActiveAccount(response.account);
        console.log("Active account:", instance.getActiveAccount());

    } catch (error) {
        console.error("MSAL Error:", error);
        console.error("Error code:", error.errorCode);
        console.error("Error message:", error.message);

        setError(`${error.errorCode}: ${error.message}`);

    } finally {
        setLoading(false);
    }
};  
  return (
        <div className="login-container">

            <h1>Telecom AI Assistant</h1>

            <p>
                Sign in with your authorized Microsoft account
                to continue.
            </p>

            <button
                onClick={handleLogin}
                disabled={loading}
            >
                {loading ? "Signing in..." : "Sign in with Microsoft"}
            </button>

            {error && <p>{error}</p>}

        </div>
    );
}

export default LoginPage;