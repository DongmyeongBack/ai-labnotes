import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { notes: true } },
      summary: { select: { id: true } },
    },
  });
  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, description } = body;

  if (!name || !String(name).trim()) {
    return NextResponse.json(
      { error: "name은 필수입니다." },
      { status: 400 }
    );
  }

  try {
    const project = await prisma.project.create({
      data: { name, description: description || null },
    });
    return NextResponse.json(project, { status: 201 });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "이미 같은 이름의 프로젝트가 있습니다." },
        { status: 409 }
      );
    }
    throw e;
  }
}
