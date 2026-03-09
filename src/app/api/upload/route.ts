import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateAudioFile } from "@/lib/validators";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const errors = validateAudioFile(file);
    if (errors.length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const ext = path.extname(file.name);
    const storedName = `${uuidv4()}${ext}`;
    const uploadPath = path.join(UPLOAD_DIR, storedName);

    await mkdir(UPLOAD_DIR, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(uploadPath, buffer);

    const audioFile = await prisma.audioFile.create({
      data: {
        filename: file.name,
        mimetype: file.type,
        size: file.size,
        path: uploadPath,
      },
    });

    return NextResponse.json(audioFile, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
