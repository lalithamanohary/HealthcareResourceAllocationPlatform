import { useState } from "react";
import api from "../services/api";

const starterPrompts = [
  "Which doctors are available today?",
  "What is the bed availability?",
  "When is my next appointment?"
];

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Ask about doctor availability, bed availability, appointments, records, or assigned nurses."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (question) => {
    if (!question.trim()) {
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);
    setInput("");

    try {
      const { data } = await api.post("/chatbot/ask", { question });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          suggestions: data.suggestions || []
        }
      ]);
    } catch (_error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I could not answer that just now. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="panel w-[min(360px,calc(100vw-2rem))] p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Quick Assistant</h3>
              <p className="text-xs text-slate-500">Fast answers from live hospital data</p>
            </div>
            <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>

          <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className="space-y-2">
                <div
                  className={`rounded-xl px-3 py-2 text-sm ${
                    message.role === "assistant"
                      ? "bg-slate-100 text-slate-700"
                      : "bg-hospital-600 text-white"
                  }`}
                >
                  {message.text}
                </div>
                {message.role === "assistant" && message.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {message.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 transition hover:bg-slate-50"
                        onClick={() => ask(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                className="rounded-full border border-hospital-100 px-3 py-1 text-xs text-hospital-700 transition hover:bg-hospital-50"
                onClick={() => ask(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="mt-4 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              ask(input);
            }}
          >
            <input
              className="input"
              placeholder="Ask a quick question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn-primary px-3" disabled={loading}>
              {loading ? "..." : "Ask"}
            </button>
          </form>
        </div>
      )}

      {!isOpen && (
        <button className="btn-primary rounded-full px-5 py-3 shadow-lg" onClick={() => setIsOpen(true)}>
          Quick Assistant
        </button>
      )}
    </div>
  );
};

export default ChatbotWidget;
