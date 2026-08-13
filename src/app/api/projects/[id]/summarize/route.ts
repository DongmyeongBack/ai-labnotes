import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeProject } from "@/lib/anthropic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });

  if (!project) {
    return NextResponse.json(
      { error: "프로젝트를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const notes = await prisma.note.findMany({
    where: { projectId: id },
    orderBy: { noteDate: "asc" },
  });

  if (notes.length === 0) {
    return NextResponse.json(
      { error: "요약할 노트가 없습니다." },
      { status: 400 }
    );
  }

  const result = await summarizeProject(project.name, notes);

  const summary = await prisma.summary.upsert({
    where: { projectId: id },
    update: {
      progress: result.progress,
      difficulty: result.difficulty,
      nextPlan: result.nextPlan,
      createdAt: new Date(),
    },
    create: {
      projectId: id,
      progress: result.progress,
      difficulty: result.difficulty,
      nextPlan: result.nextPlan,
    },
  });

  return NextResponse.json(summary);
}
