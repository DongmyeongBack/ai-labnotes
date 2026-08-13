import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";
import SummaryCard from "@/components/SummaryCard";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: { id },
    include: { summary: true },
  });

  if (!note) {
    notFound();
  }

  const isStale = note.summary
    ? note.summary.createdAt < note.updatedAt
    : false;

  return (
    <main className="max-w-4xl mx-auto p-6 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">{note.title}</h1>
        <p className="text-sm text-gray-500">
          {new Date(note.noteDate).toLocaleDateString("ko-KR")}
        </p>
      </div>

      <div className="border rounded-md p-4 prose prose-sm max-w-none">
        <ReactMarkdown>{note.content}</ReactMarkdown>
      </div>

      <SummaryCard
        noteId={note.id}
        summary={note.summary}
        isStale={isStale}
      />
    </main>
  );
}
