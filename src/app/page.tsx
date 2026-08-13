import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NoteList from "@/components/NoteList";

export const dynamic = "force-dynamic";

export default async function Home() {
  const notes = await prisma.note.findMany({
    orderBy: { noteDate: "desc" },
    include: { summary: { select: { id: true } } },
  });

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">연구노트</h1>
        <Link
          href="/notes/new"
          className="bg-black text-white px-4 py-2 rounded-md text-sm"
        >
          새 노트 작성
        </Link>
      </div>
      <NoteList notes={notes} />
    </main>
  );
}
