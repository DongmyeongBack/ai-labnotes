import NoteEditor from "@/components/NoteEditor";

export default async function NewNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="w-full px-6 py-6 sm:px-10 lg:px-16">
      <h1 className="text-2xl font-bold mb-6">새 연구노트 작성</h1>
      <NoteEditor projectId={id} />
    </main>
  );
}
