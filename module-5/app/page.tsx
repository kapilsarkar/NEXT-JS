"use client";
import { useState, SubmitEvent } from "react";

export default function Home() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/todo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, completed: false }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage("Todo created: " + data.todo.title);
        setTitle("");
      } else {
        setMessage("Failed to create todo");
      }
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Welcome to the Home Page</h1>
      <p>This is the main landing page of the application.</p>
      <h2>ROUTE HANDLERS</h2>
      <div>
        <h2>Create Todo</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your Todo Title"
            value={title}
            required
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}