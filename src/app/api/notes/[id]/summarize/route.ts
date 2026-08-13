import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { summarizeNote } from "@/lib/anthropic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const note = await prisma.note.findUnique({ where: { id } });

  if (!note) {
    return NextResponse.json({ error: "노트를 찾을 수 없습니다." }, { status: 404 });
  }

  const result = await summarizeNote(note.title, note.content);

  const summary = await prisma.summary.upsert({
    where: { noteId: id },
    update: {
      progress: result.progress,
      difficulty: result.difficulty,
      nextPlan: result.nextPlan,
      createdAt: new Date(),
    },
    create: {
      noteId: id,
      progress: result.progress,
      difficulty: result.difficulty,
      nextPlan: result.nextPlan,
    },
  });

  return NextResponse.json(summary);
}
