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
