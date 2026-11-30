
import { useState } from "react";
import "./App.css";
import { useMsal } from "@azure/msal-react";

function AssistantPage() {

  // Get logged-in user's Microsoft account
  const { accounts } = useMsal();

  const account = accounts[0];

  const userDetails = {
    name: account?.name,
    email: account?.username,
  };

  // Check user details in browser console
  console.log("Logged-in user:", userDetails);

  // Store the question typed by the user
  const [question, setQuestion] = useState("");

  // Store all chat messages
  const [messages, setMessages] = useState([]);

  // Track whether the AI is processing
  const [loading, setLoading] = useState(false);

  // Handle sending a question to FastAPI
  const handleSend = async () => {
    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    const userMessage = {
      type: "user",
      text: userQuestion,
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: userQuestion,
          user: {
        name: userDetails.name,
        email: userDetails.email,
      },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage = {
        type: "assistant",
        text: data.answer,
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ]);

    } catch (error) {
      console.error("FastAPI connection error:", error);

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          type: "assistant",
          text: "Sorry, I couldn't connect to the AI service. Please check whether FastAPI is running and try again.",
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Handle suggested question clicks
  const handleSuggestion = (text) => {
    setQuestion(text);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">T</div>
          <div>
            <h2>Telecom AI Assistant</h2>
            <p>Intelligent Customer Support</p>
          </div>
        </div>
        <span className="status">● Online</span>
      </header>

      <main className="chat-container">
        <section className="welcome-section">
          <h1>How can I help you today?</h1>
          <p>
            Ask questions about telecom services, FAQs,
            or support ticket analytics.
          </p>

          <div className="suggestions">
            <button
              onClick={() =>
                handleSuggestion("Which city has the most support tickets?")
              }
            >
              📊 Ticket analytics
              <small>Which city has the most tickets?</small>
            </button>

            <button
              onClick={() =>
                handleSuggestion("How can I resolve network issues?")
              }
            >
              📄 FAQs and guides
              <small>How can I resolve network issues?</small>
            </button>
          </div>
        </section>

        <section className="messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.type}`}
            >
              <strong>
                {message.type === "user" ? "You" : "AI Assistant"}
              </strong>
              <p>{message.text}</p>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <strong>AI Assistant</strong>
              <p>Thinking...</p>
            </div>
          )}
        </section>

        <div className="input-section">
          <input
            type="text"
            placeholder="Ask me anything..."
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSend();
            }}
            disabled={loading}
          />

          <button
            onClick={handleSend}
            disabled={loading || !question.trim()}
          >
            {loading ? "Thinking..." : "Send ➤"}
          </button>
        </div>

        <p className="footer-text">
          Telecom AI Assistant • Powered by Hybrid RAG and SQL RAG
        </p>
      </main>
    </div>
  );
}

export default AssistantPage;