"use client";
import { useState } from "react";
export default function AskInstructor({ courseId }) {
  // message aur status store kro
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  // api/message se fetch kro
  async function handleSend() {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, message }),
    });

    const data = await res.json();
    if (res.ok) {
      setStatus("Message sent to Instructor!");
      setMessage("");
    } else {
      setStatus(data.message);
    }
  }
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm mt-6">
      <h3 className="font-semibold mb-3">Ask your Instructor</h3>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your doubt here..."
        rows="3"
        className="border p-3 rounded-lg outline-none focus:border-black w-full mb-3"
      ></textarea>
      <button
        type="button"
        onClick={handleSend}
        className="bg-black text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-800 transition"
      >
        Send
      </button>
      {status && <p className="mt-2 text-sm text-gray-600">{status}</p>}
    </div>
  );
}
