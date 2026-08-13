import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const notes = await prisma.note.findMany({
    orderBy: { noteDate: "desc" },
    include: { summary: { select: { id: true } } },
  });
  return NextResponse.json(notes);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, content, noteDate } = body;

  if (!title || !content || !noteDate) {
    return NextResponse.json(
      { error: "title, content, noteDate는 필수입니다." },
      { status: 400 }
    );
  }

  const note = await prisma.note.create({
    data: { title, content, noteDate: new Date(noteDate) },
  });

  return NextResponse.json(note, { status: 201 });
}
