import NoteEditor from "@/components/NoteEditor";

export default function NewNotePage() {
  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">새 연구노트 작성</h1>
      <NoteEditor />
    </main>
  );
}
