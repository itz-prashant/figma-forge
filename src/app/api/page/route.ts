import { NextResponse } from "next/server";
import  prisma  from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

// ✅ CREATE PAGE
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, figmaUrl, pageName, prompt } = await req.json();

    if (!projectId || !figmaUrl) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    const page = await prisma.page.create({
      data: {
        projectId,
        figmaUrl,
        pageName,
        prompt,
      },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ✅ GET ALL PAGES
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json({ error: "ProjectId required" }, { status: 400 });
  }

  const pages = await prisma.page.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(pages);
}