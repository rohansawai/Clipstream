import { z } from "zod";

export const createJobSchema = z.object({
  audioFileId: z.string().min(1, "Audio file ID is required"),
  jobType: z.enum([
    "EXTRACT_METADATA",
    "CONVERT_FORMAT",
    "GENERATE_WAVEFORM",
    "TRIM_CLIP",
  ]),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ACCEPTED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/flac",
  "audio/ogg",
  "audio/mp4",
  "audio/aac",
  "audio/x-m4a",
  "audio/x-wav",
  "audio/wave",
];

const ACCEPTED_EXTENSIONS = [
  ".mp3", ".wav", ".flac", ".ogg", ".m4a", ".aac", ".mp4", ".wma",
];

export function validateAudioFile(file: File) {
  const errors: string[] = [];

  if (file.size > MAX_FILE_SIZE) {
    errors.push(`File too large. Max size is ${MAX_FILE_SIZE / 1024 / 1024}MB`);
  }

  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  const hasValidType = ACCEPTED_AUDIO_TYPES.includes(file.type);
  const hasValidExt = ACCEPTED_EXTENSIONS.includes(ext);

  if (!hasValidType && !hasValidExt) {
    errors.push(
      `Invalid audio file. Accepted formats: ${ACCEPTED_EXTENSIONS.join(", ")}`
    );
  }

  return errors;
}
