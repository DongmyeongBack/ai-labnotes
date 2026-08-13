import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProjectList from "@/components/ProjectList";

export const dynamic = "force-dynamic";

export default async function Home() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { notes: true } },
      summary: { select: { id: true } },
    },
  });

  return (
    <main className="w-full px-6 py-6 sm:px-10 lg:px-16">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">연구 프로젝트</h1>
        <Link
          href="/projects/new"
          className="bg-black text-white px-4 py-2 rounded-md text-sm"
        >
          새 프로젝트 만들기
        </Link>
      </div>
      <ProjectList projects={projects} />
    </main>
  );
}
