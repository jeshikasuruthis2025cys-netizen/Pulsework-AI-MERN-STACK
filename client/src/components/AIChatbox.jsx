import React, { useEffect, useRef, useState } from "react";
import { Bot, LoaderCircle, Send, Sparkles, User } from "lucide-react";

import API from "../services/api";

import "./AIChatbox.css";

const getErrorMessage = (error) =>
    error?.response?.data?.message ||
    "The AI assistant could not respond. Please try again.";

function AIChatbox({ tasks }) {
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const sendMessage = async (event) => {
        event.preventDefault();

        const text = message.trim();
        if (!text || loading) return;

        setLoading(true);
        setError("");

        try {
            const response = await API.post("/ai/chat", {
                message: text,
                history: messages.slice(-10).map((item) => ({
                    role: item.role === "assistant" ? "model" : "user",
                    text: item.text
                })),
                tasks
            });

            const answer = response.data?.answer;
            if (typeof answer !== "string" || !answer.trim()) {
                throw new Error("The AI assistant returned an empty response.");
            }

            setMessages((currentMessages) => [
                ...currentMessages,
                { role: "user", text },
                { role: "assistant", text: answer.trim() }
            ]);
            setMessage("");
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="ai-chatbox" aria-labelledby="ai-chatbox-title">
            <header className="ai-chatbox-header">
                <div className="ai-chatbox-heading-icon">
                    <Sparkles size={20} aria-hidden="true" />
                </div>
                <div>
                    <h2 id="ai-chatbox-title">PulseWorks AI</h2>
                    <p>Ask about your tasks, priorities, or planning.</p>
                </div>
            </header>

            <div className="ai-chatbox-messages" aria-live="polite">
                {messages.length === 0 ? (
                    <div className="ai-chatbox-welcome">
                        <Bot size={28} aria-hidden="true" />
                        <p>
                            Hi! I can help you understand your workspace and
                            plan your next steps.
                        </p>
                    </div>
                ) : (
                    messages.map((item, index) => (
                        <div
                            className={`ai-chatbox-message ai-chatbox-message-${item.role}`}
                            key={`${item.role}-${index}`}
                        >
                            <span className="ai-chatbox-avatar" aria-hidden="true">
                                {item.role === "assistant" ? (
                                    <Bot size={16} />
                                ) : (
                                    <User size={16} />
                                )}
                            </span>
                            <p>{item.text}</p>
                        </div>
                    ))
                )}

                {loading && (
                    <div className="ai-chatbox-thinking" role="status">
                        <LoaderCircle size={16} className="ai-chatbox-spinner" />
                        Thinking...
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {error && (
                <p className="ai-chatbox-error" role="alert">
                    {error}
                </p>
            )}

            <form className="ai-chatbox-form" onSubmit={sendMessage}>
                <textarea
                    aria-label="Message the AI assistant"
                    placeholder="Ask PulseWorks AI..."
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    maxLength={2000}
                    rows={2}
                    disabled={loading}
                />
                <button
                    type="submit"
                    aria-label="Send message"
                    disabled={loading || !message.trim()}
                >
                    {loading ? (
                        <LoaderCircle size={18} className="ai-chatbox-spinner" />
                    ) : (
                        <Send size={18} />
                    )}
                </button>
            </form>
            <span className="ai-chatbox-disclaimer">
                AI responses can be inaccurate. Verify important details.
            </span>
        </section>
    );
}

export default AIChatbox;
