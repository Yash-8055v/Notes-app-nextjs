"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";

const NotesClient = ({ initialNotes }) => {
  const [notes, setNotes] = useState(initialNotes);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const[editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const createNote = async (e) => {
    if (!title.trim() || !content.trim()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      const result = await response.json();

      // when new note created for displaying latest note
      if (result.success) {
        setNotes([result.data, ...notes]);
        toast.success("Notes created successfully");
        setTitle("");
        setContent("");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error creating note: ", error);
      toast.error("Something went wrong")
    }
  };

  const deleteNote = async (id) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if(result.success) {
        setNotes(notes.filter((note) => note._id !== id))
        toast.success("Notes Deleted Successfully")
      }

    } catch (error) {
      console.error("Error deleting note: ", error);
      toast.error("Something went wrong");
    }
  };

  const startEdit = (note) => {
    setEditingId(note._id)
    setEditTitle(note.title)
    setEditContent(note.content)
  }

  const cancelEdit = (note) => {
    setEditingId(null)
    setEditTitle("")
    setEditContent("")
  }

  const updateNote = async (id) => {
    setLoading(true);
    if (!editTitle.trim() || !editContent.trim()) return;
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body:JSON.stringify({title: editTitle, content: editContent})
      });

      const result = await response.json();

      if(result.success) {
        toast.success("Notes updated successfully");
        setNotes(notes.map((note) => (note._id === id ? result.data : note)));
        setEditingId(null);
        setEditTitle("");
        setEditContent("")
      }

      setLoading(false);
    } catch (error) {
      console.error("Error updating note: ", error);
      toast.error("Something went wrong")
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createNote} className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl text-gray-800">Create New Note</h2>
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Note Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
          />

          <textarea
            placeholder="Note Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
          ></textarea>

          <button
            type="Submit"
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Note"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Notes ({notes.length})</h2>
        {notes.length === 0 ? (
          <p className="text-gray-500">
            No Notes Yet. Create Your First Note Above
          </p>
        ) : (
          notes.map((note) => (
            <div key={note._id} className="bg-white p-6 rounded-lg shadow-md">

            {
              editingId === note._id ? (
                // Editing Single note
                <>
                  <div className="space-y-4">
                    <input
            type="text"
            placeholder="Note Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
          />

          <textarea
            placeholder="Note Content"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            required
          ></textarea>

          <div className="flex gap-2">
                <button 
                  onClick={() => updateNote(note._id)}
                  disabled={loading}
                  className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save"}
                </button>

                <button 
                  onClick={cancelEdit}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                >
                  Cancel
                </button>
          </div>
                  </div>
                </>
              ) : (

                // Shows all notes
                <> 
                  <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold">{note.title}</h3>
                <div className="flex gap-2">
                  <button className="text-blue-500 hover:text-blue-700 text-sm" 
                  
                  onClick={() => startEdit(note)}
                  >
                    Edit
                  </button>
                  <button className="text-blue-500 hover:text-blue-700 text-sm"

                  onClick={() => deleteNote(note._id)}
                  
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-gray-700 mb-2">{note.content}</p>
              <p className="text-sm text-gray-500">
                Created: {new Date(note.createdAt).toLocaleDateString("en-IN")}
              </p>
              {note.updatedAt !== note.createdAt && (
                <p className="text-sm text-gray-500">
                  Updated: {new Date(note.updatedAt).toLocaleDateString("en-IN")}
                </p>
              )}
                </>
              )
            }

              
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesClient;
