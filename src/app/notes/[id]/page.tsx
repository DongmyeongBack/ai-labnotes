import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: { id },
    include: { project: { select: { id: true, name: true } } },
  });

  if (!note) {
    notFound();
  }

  return (
    <main className="w-full px-6 py-6 sm:px-10 lg:px-16 flex flex-col gap-6">
      <div>
        <Link
          href={`/projects/${note.project.id}`}
          className="text-sm text-gray-500 hover:underline"
        >
          ← {note.project.name}
        </Link>
        <h1 className="text-2xl font-bold mt-1">{note.title}</h1>
        <p className="text-sm text-gray-500">
          {new Date(note.noteDate).toLocaleDateString("ko-KR")}
        </p>
      </div>

      <div className="border rounded-md p-4 prose prose-sm max-w-none">
        <ReactMarkdown>{note.content}</ReactMarkdown>
      </div>
    </main>
  );
}
