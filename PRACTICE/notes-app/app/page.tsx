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

   return <NotesClient initialNotes={initialNotes}/>;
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