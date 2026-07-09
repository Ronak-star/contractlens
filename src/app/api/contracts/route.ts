import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { extractPdfText } from "@/lib/pdf";
import { extractClauses } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rateLimit";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const contracts = await db.contract.findMany({
    where: { userId: (session.user as { id: string }).id },
    orderBy: { uploadedAt: "desc" },
    include: { _count: { select: { clauses: true } } },
  });

  return NextResponse.json({ contracts });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const rate = checkRateLimit(`upload:${userId}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Attach a PDF file." }, { status: 400 });
  }
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF files are supported." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File must be under 15MB." }, { status: 400 });
  }

  const contract = await db.contract.create({
    data: {
      userId,
      fileName: file.name,
      status: "ANALYZING",
    },
  });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { text, pageCount } = await extractPdfText(buffer);

    if (!text.trim()) {
      throw new Error("No extractable text found — the PDF may be a scanned image.");
    }

    const { clauses } = await extractClauses(text);

    await db.$transaction([
      db.clause.createMany({
        data: clauses.map((c) => ({
          contractId: contract.id,
          title: c.title,
          riskLevel: c.riskLevel,
          summary: c.summary,
          pageHint: c.pageHint ?? null,
        })),
      }),
      db.contract.update({
        where: { id: contract.id },
        data: { status: "COMPLETE", pageCount },
      }),
    ]);
  } catch (err) {
    await db.contract.update({
      where: { id: contract.id },
      data: {
        status: "ERROR",
        errorMessage: err instanceof Error ? err.message : "Analysis failed.",
      },
    });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed.", contractId: contract.id },
      { status: 502 }
    );
  }

  return NextResponse.json({ contractId: contract.id }, { status: 201 });
}
