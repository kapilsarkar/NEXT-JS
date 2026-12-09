"use client";
import { useState } from "react";

interface Note {
    _id: string;
    title: string;
    content: string;
}

const emptyForm = { id: "", title: "", content: "" };

export default function NotesClient(
    { initialNotes }: { initialNotes: Note[] },
) {
    const [notes, setNotes] = useState<Note[]>(initialNotes);
    const [form, setForm] = useState(emptyForm);
    const [isLoading, setIsLoading] = useState(false);

    const isEditing = Boolean(form.id);

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!form.title.trim() || !form.content.trim()) {
            return alert("Please fill in all fields");
        }

        try {
            setIsLoading(true);
            const res = await fetch(
                isEditing ? `/api/notes/${form.id}` : "/api/notes",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        title: form.title,
                        content: form.content,
                    }),
                },
            );

            if (!res.ok) throw new Error("Failed to save note");
            const savedNote: Note = await res.json();

            setNotes((prev) =>
                isEditing
                    ? prev.map((n) => (n._id === savedNote._id ? savedNote : n))
                    : [savedNote, ...prev]
            );
            setForm(emptyForm);
        } catch (error) {
            console.error(error);
            alert("Error saving note");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (note: Note) => {
        setForm({ id: note._id, title: note.title, content: note.content });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this note?")) return;

        try {
            const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete");

            setNotes((prev) => prev.filter((n) => n._id !== id));
            if (form.id === id) setForm(emptyForm);
        } catch (error) {
            console.error(error);
            alert("Error deleting note");
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 p-10">
            <div className="max-w-5xl mx-auto">
                <header className="mb-10">
                    <h1 className="text-5xl font-bold text-yellow-500 mb-2">
                        My Notes
                    </h1>
                    <p className="text-gray-500">
                        Create, Read, Update, Delete your Notes
                    </p>
                </header>

                <form
                    onSubmit={onSubmit}
                    className="bg-gray-900 rounded-lg shadow-md p-5 mb-10 border border-gray-800 space-y-5"
                >
                    <div>
                        <label className="block text-sm font-medium text-yellow-500 mb-2">
                            Title
                        </label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) =>
                                setForm({ ...form, title: e.target.value })}
                            placeholder="Enter Note title"
                            className="w-full px-5 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 placeholder-gray-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-yellow-500 mb-2">
                            Content
                        </label>
                        <textarea
                            rows={5}
                            value={form.content}
                            onChange={(e) =>
                                setForm({ ...form, content: e.target.value })}
                            placeholder="Enter Note content"
                            className="w-full px-5 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 placeholder-gray-500"
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-yellow-500 text-gray-950 py-2 px-5 rounded-lg hover:bg-yellow-600 disabled:bg-gray-600 transition font-semibold"
                        >
                            {isLoading
                                ? "Saving..."
                                : isEditing
                                ? "Update Note"
                                : "Add Note"}
                        </button>

                        {isEditing && (
                            <button
                                type="button"
                                onClick={() => setForm(emptyForm)}
                                className="bg-gray-700 text-white py-2 px-5 rounded-lg hover:bg-gray-600 transition font-semibold"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {notes.length === 0
                        ? (
                            <p className="col-span-full text-center py-12 text-gray-500 text-lg">
                                No Notes Yet. Create One to Get Started
                            </p>
                        )
                        : (
                            notes.map((note) => (
                                <div
                                    key={note._id}
                                    className="bg-gray-900 p-5 rounded-lg shadow-md border border-gray-800 flex flex-col justify-between"
                                >
                                    <div>
                                        <h2 className="text-xl font-semibold text-yellow-500 mb-2">
                                            {note.title}
                                        </h2>
                                        <p className="text-gray-300 whitespace-pre-wrap mb-4">
                                            {note.content}
                                        </p>
                                    </div>

                                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                                        <button
                                            type="button"
                                            onClick={() => handleEdit(note)}
                                            className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(note._id)}
                                            className="px-4 py-1.5 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                </div>
            </div>
        </div>
    );
}
