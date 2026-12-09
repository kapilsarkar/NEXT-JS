import { connectDB } from "@/lib/db";
import { Note } from "@/lib/models/Note";

export async function GET() {
    try {
        await connectDB();
        const notes = await Note.find().sort({ createdAt: -1 }).lean();

        return Response.json(notes, { status: 200 });
    } catch (error) {
        console.error("GET /api/notes error:", error);
        return Response.json(
            { error: "Failed to fetch notes" },
            { status: 500 }
        );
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
        return Response.json(
            { error: "Failed to create note" },
            { status: 500 }
        );
    }
}
