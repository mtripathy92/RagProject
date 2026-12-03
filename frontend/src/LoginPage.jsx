
import { useState } from "react";
import { useMsal } from "@azure/msal-react";
import "./LoginPage.css";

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

        } catch (error) {
            console.error("MSAL Error:", error);

            setError(
                error.errorCode
                    ? `${error.errorCode}: ${error.message}`
                    : error.message
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            {/* Left side - Telecom branding */}
            <section className="login-visual">
                <img
                    src="/telecom-login-visual.png"
                    alt="Telecom network and connected city"
                />
            </section>

            {/* Right side - Login panel */}
            <section className="login-panel">

                <div className="login-content">

                    <div className="microsoft-brand">
                        <div className="ms-logo">
                            <span className="ms-red"></span>
                            <span className="ms-green"></span>
                            <span className="ms-blue"></span>
                            <span className="ms-yellow"></span>
                        </div>
                        <span>Microsoft</span>
                    </div>

                    <h1>Welcome Back!</h1>

                    <p className="login-description">
                        Sign in to access your Telecom
                        Customer Support AI Assistant.
                    </p>

                    <button
                        className="microsoft-login-button"
                        onClick={handleLogin}
                        disabled={loading}
                    >
                        <div className="button-ms-logo">
                            <span className="ms-red"></span>
                            <span className="ms-green"></span>
                            <span className="ms-blue"></span>
                            <span className="ms-yellow"></span>
                        </div>

                        <span>
                            {loading
                                ? "Signing in..."
                                : "Continue with Microsoft"}
                        </span>

                        {!loading && <span className="login-arrow">→</span>}
                    </button>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <div className="login-divider">
                        <span></span>
                        <p>or</p>
                        <span></span>
                    </div>

                    <div className="security-notice">
                        <div className="security-icon">🛡️</div>
                        <div>
                            <strong>
                                Secure access for authorized users only
                            </strong>
                            <p>
                                Your data is protected with Microsoft security.
                            </p>
                        </div>
                    </div>

                    <p className="login-footer">
                        CONNECT · SUPPORT · EMPOWER
                    </p>

                </div>
            </section>

        </div>
    );
}

export default LoginPage;