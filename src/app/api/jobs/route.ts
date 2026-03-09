import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { audioQueue } from "@/lib/queue";
import { createJobSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createJobSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { audioFileId, jobType } = parsed.data;

    const audioFile = await prisma.audioFile.findUnique({
      where: { id: audioFileId },
    });

    if (!audioFile) {
      return NextResponse.json(
        { error: "Audio file not found" },
        { status: 404 }
      );
    }

    const job = await prisma.processingJob.create({
      data: {
        audioFileId,
        jobType,
      },
    });

    await audioQueue.add(jobType, {
      jobId: job.id,
      audioFileId: audioFile.id,
      audioFilePath: audioFile.path,
      jobType,
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error("Job creation error:", error);
    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const jobs = await prisma.processingJob.findMany({
      include: { audioFile: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error("Failed to fetch jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}
