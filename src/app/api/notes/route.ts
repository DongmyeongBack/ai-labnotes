import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, content, noteDate, projectId } = body;

  if (!title || !content || !noteDate || !projectId) {
    return NextResponse.json(
      { error: "title, content, noteDate, projectId는 필수입니다." },
      { status: 400 }
    );
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) {
    return NextResponse.json(
      { error: "프로젝트를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const note = await prisma.note.create({
    data: { title, content, noteDate: new Date(noteDate), projectId },
  });

  return NextResponse.json(note, { status: 201 });
}
