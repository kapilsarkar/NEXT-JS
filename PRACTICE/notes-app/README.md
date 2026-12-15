# NEXT-JS-NOTES-APP

---


![IMG](./public/NOTES-APP.png)

---

## Notes Mini App — Full-Stack Next.js & MongoDB CRUD Revision Guide

A full-stack CRUD (Create, Read, Update, Delete) Notes application built with **Next.js App Router (Next.js 16)**, **TypeScript/JavaScript**, **MongoDB**, **Mongoose**, and **Tailwind CSS**.

---

## 1. Project Folder Structure

```text
notes-app-min-project-1/
├── app/
│   ├── api/
│   │   └── notes/
│   │       ├── [id]/
│   │       │   └── route.js       # PUT (Update) & DELETE (Delete) by ID
│   │       └── route.js           # GET (Read all) & POST (Create)
│   ├── components/
│   │   └── NotesClient.tsx        # Client Component (Form, State, Edit/Delete UI)
│   └── page.tsx                   # Server Component (Fetches initial data with Suspense)
└── lib/
    ├── models/
    │   └── Note.js                # Mongoose Schema & Model
    └── db.js                      # MongoDB Connection Utility
```

## 2. Step-by-Step Build & Architecture

- Step 1: Database Connection (`lib/db.js`)

- Connects Next.js to local MongoDB and prevents opening duplicate connections across hot-reloads by checking `mongoose.connection.readyState`.

```js
import mongoose from "mongoose";

export async function connectDB() {
   if (mongoose.connection.readyState >= 1) {
      return;
   }

   try {
      await mongoose.connect("mongodb://localhost:27017/notes-mini-app");
      console.log("Connected to MongoDB", "💚");
   } catch (error) {
      console.error("Error connecting to MongoDB:", error);
      throw error;
   }
}

```

- Key Takeaway: Always `throw error` instead of `throw new Error(error)` so the original error message and stack trace are preserved.

## Step 2: Mongoose Schema & Model (`lib/models/Note.js`)

- Defines the structure of a Note document with automatic createdAt and updatedAt fields.

```js
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
   {
      title: {
         type: String,
         required: true,
      },
      content: {
         type: String,
         required: true,
      },
   },
   { timestamps: true }
);

export const Note = mongoose.models.Note || mongoose.model("Note", noteSchema);
```

- Key Takeaway: Use `mongoose.models.Note` (plural `models`), not `mongoose.model.Note. mongoose.models` holds already-compiled models and prevents `OverwriteModelError` during Next.js hot-reloads.

## Step 3: Collection API Route (`app/api/notes/route.js`)

- Handles fetching all notes (`GET /api/notes`) and creating a new note (`POST /api/notes`).

```js
import { connectDB } from "@/lib/db";
import { Note } from "@/lib/models/Note";

export async function GET() {
   try {
      await connectDB();
      const notes = await Note.find().sort({ createdAt: -1 }).lean();

      return Response.json(notes, { status: 200 });
   } catch (error) {
      console.error("GET /api/notes error:", error);
      return Response.json({ error: "Failed to fetch notes" }, { status: 500 });
   }
}

export async function POST(req) {
   try {
      await connectDB();
      const { title, content } = await req.json();

      if (!title?.trim() || !content?.trim()) {
         return Response.json(
            { error: "Title and content are required" },
            { status: 400 }
         );
      }

      const note = await Note.create({
         title: title.trim(),
         content: content.trim(),
      });

      return Response.json(note, { status: 201 });
   } catch (error) {
      console.error("POST /api/notes error:", error);
      return Response.json({ error: "Failed to create note" }, { status: 500 });
   }
}
```

- Key Takeaways:

  - Route Handler files must be named `route.js` or `route.ts` (singular—routes.js causes a 404).

  - Use Mongoose's `.sort({ createdAt: -1 })` on the query, not JS array .toSorted().

## Step 4: Dynamic Item API Route (`app/api/notes/[id]/route.js`)

- Handles updating (`PUT /api/notes/:id`) and deleting (`DELETE /api/notes/:id`) a single note using its MongoDB `_id`.

```js
import { connectDB } from "@/lib/db";
import { Note } from "@/lib/models/Note";

export async function PUT(req, { params }) {
   try {
      await connectDB();
      const { id } = await params;
      const { title, content } = await req.json();

      if (!title?.trim() || !content?.trim()) {
         return Response.json(
            { error: "Title and content are required" },
            { status: 400 }
         );
      }

      const updatedNote = await Note.findByIdAndUpdate(
         id,
         { title: title.trim(), content: content.trim() },
         { new: true }
      );

      if (!updatedNote) {
         return Response.json({ error: "Note not found" }, { status: 404 });
      }

      return Response.json(updatedNote, { status: 200 });
   } catch (error) {
      console.error("PUT error:", error);
      return Response.json({ error: "Failed to update note" }, { status: 500 });
   }
}

export async function DELETE(req, { params }) {
   try {
      await connectDB();
      const { id } = await params;

      const deletedNote = await Note.findByIdAndDelete(id);

      if (!deletedNote) {
         return Response.json({ error: "Note not found" }, { status: 404 });
      }

      return Response.json({ message: "Deleted" }, { status: 200 });
   } catch (error) {
      console.error("DELETE error:", error);
      return Response.json({ error: "Failed to delete note" }, { status: 500 });
   }
}
```

- Key Takeaways:

  - In Next.js 15/16,`params` is a Promise—always `await params` before destructuring.

  - Pass `{ new: true }` to `findByIdAndUpdate()` so Mongoose returns the updated document rather than the old one.

## Step 5: Server Component Entry (`app/page.tsx`)

- Fetches initial notes directly from MongoDB on the server and passes serialized plain JSON to `NotesClient`.

```ts
import { Suspense } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/db";
import { Note } from "@/lib/models/Note";
import NotesClient from "./components/NotesClient";

async function NotesLoader() {
   await connection();
   await connectDB();

   const rawNotes = await Note.find().sort({ createdAt: -1 }).lean();
   const initialNotes = JSON.parse(JSON.stringify(rawNotes));

   return <NotesClient initialNotes="{initialNotes}"/>;
}

export default function Home() {
   return (
      <Suspense
         fallback={
            <div className="min-h-screen bg-gray-950 p-10 text-yellow-500">
               Loading notes...
            </div>
         }
      >
         <NotesLoader/>
      </Suspense>
   );
}
```

- Key Takeaways:

   - Next.js 16 Prerendering / Blocking Route Rule: Calling connectDB() or await connection() at the top level of page.tsx triggers a Blocking Route or unstable Date.now() error. Wrapping the database loader in <Suspense> lets Next.js prerender the page shell while streaming dynamic DB data.

   - Serialization: JSON.parse(JSON.stringify(rawNotes)) converts MongoDB ObjectId and Date instances into plain strings so they can cross the Server-to-Client Component boundary.

   - No useEffect Needed: Fetching initial data on the server eliminates client-side useEffect fetch waterfalls and React 19 set-state-in-effect lint warnings.

## Step 6: Interactive Client Component (`app/components/NotesClient.tsx`)

- Manages form inputs, Edit mode (form.id), and instant UI state updates after `POST, PUT, and DELETE` requests.

```ts
"use client";
import { useState } from "react";

interface Note {
   _id: string;
   title: string;
   content: string;
}

const emptyForm = { id: "", title: "", content: "" };

export default function NotesClient({ initialNotes }: { initialNotes: Note[] }) {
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
               body: JSON.stringify({ title: form.title, content: form.content }),
            }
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
               <h1 className="text-5xl font-bold text-yellow-500 mb-2">My Notes</h1>
               <p className="text-gray-500">Create, Read, Update, Delete your Notes</p>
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
                     onChange={(e) => setForm({ ...form, title: e.target.value })}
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
                     onChange={(e) => setForm({ ...form, content: e.target.value })}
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
                     {isLoading ? "Saving..." : isEditing ? "Update Note" : "Add Note"}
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
               {notes.length === 0 ? (
                  <p className="col-span-full text-center py-12 text-gray-500 text-lg">
                     No Notes Yet. Create One to Get Started
                  </p>
               ) : (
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
                              onClick={() => handleDelete(note._id)}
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
```

## 3. Common Errors & Fixes Cheat Sheet

| Error / Symptom | Root Cause | Fix |
| :--- | :--- | :--- |
| `Unstable value Date.now() while prerendering` / `Blocking Route` | Calling `connectDB()` or `await connection()` directly at top level of `app/page.tsx` | Move DB query into a child async component and wrap it in `<Suspense>` |
| `POST /api/notes 404 (Not Found)` | File named `routes.js` instead of `route.js` | Rename to `app/api/notes/route.js` (singular) |
| `res.ok` is always `undefined` on `fetch()` | Missing `async` on handler and `await` before `fetch()` | Use `const res = await fetch(...)` inside an `async` function |
| `OverwriteModelError: Cannot overwrite 'Note' model` | Used `mongoose.model.Note` (function) instead of `mongoose.models.Note` (object) | Use `mongoose.models.Note \|\| mongoose.model("Note", noteSchema)` |
| `500 Internal Server Error` on `GET /api/notes` | Chained JS `.toSorted({ createdAt: -1 })` instead of Mongoose `.sort()` | Use `await Note.find().sort({ createdAt: -1 })` |
| `ts(1261)` file casing mismatch on Windows | File on disk was `Notesclient.tsx` while import used `NotesClient` | Match exact PascalCase (`NotesClient.tsx`) and omit `.tsx` in imports |
| `Calling setState synchronously within an effect` | Fetching initial data inside `useEffect` in React 19 | Fetch initial data in Server Component (`page.tsx`) and pass as `initialNotes` prop |
