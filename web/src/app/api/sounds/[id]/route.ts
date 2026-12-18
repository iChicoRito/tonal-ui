import fs from "node:fs/promises"
import path from "node:path"
import { NextResponse, type NextRequest } from "next/server"

import { checkSoundAccess, isValidPreviewId, PREVIEW_ID_RE } from "@/lib/sound-access"

export const runtime = "nodejs"

const STORAGE_DIR = path.join(process.cwd(), "storage", "previews")

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params

  if (!PREVIEW_ID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid sound id." }, { status: 400 })
  }

  if (!isValidPreviewId(id)) {
    return NextResponse.json({ error: "Sound not found." }, { status: 404 })
  }

  const access = checkSoundAccess(id)
  if (!access.allowed) {
    return NextResponse.json(
      { error: "This sound requires an active plan.", code: "SOUND_LOCKED", tier: "locked" },
      { status: 403, headers: { "Cache-Control": "no-store", "X-Tonal-Access": "locked" } },
    )
  }

  const filePath = path.join(STORAGE_DIR, `${id}.mp3`)
  let buf: Buffer
  try {
    buf = await fs.readFile(filePath)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Sound file not found." }, { status: 404 })
    }
    throw err
  }

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(buf.byteLength),
      "X-Tonal-Access": access.reason,
      "Cache-Control":
        access.reason === "free" ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  })
}
