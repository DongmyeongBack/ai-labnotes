import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import NoteList from "@/components/NoteList";
import SummaryCard from "@/components/SummaryCard";
import DeleteProjectButton from "@/components/DeleteProjectButton";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      notes: { orderBy: { noteDate: "desc" } },
      summary: true,
    },
  });

  if (!project) {
    notFound();
  }

  const isStale = project.summary
    ? project.notes.some((note) => note.updatedAt > project.summary!.createdAt)
    : false;

  return (
    <main className="w-full px-6 py-6 sm:px-10 lg:px-16 flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-gray-500 mt-1">{project.description}</p>
          )}
        </div>
        <DeleteProjectButton projectId={project.id} />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">연구노트</h2>
        <Link
          href={`/projects/${project.id}/notes/new`}
          className="bg-black text-white px-4 py-2 rounded-md text-sm"
        >
          새 노트 작성
        </Link>
      </div>
      <NoteList notes={project.notes} />

      <SummaryCard
        projectId={project.id}
        summary={project.summary}
        isStale={isStale}
      />
    </main>
  );
}
