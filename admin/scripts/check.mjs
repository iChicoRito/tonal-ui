import fs from "node:fs"
import path from "node:path"
for (const dir of [".next/static", ".next/server/app", "public", "src"]) {
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, name)
    if (!fs.statSync(file).isFile()) continue
    if (name.endsWith(".map") && dir !== ".next/server/app") throw Error(file)
    if (!/\.(?:js|tsx?|html|rsc|json|css)$/.test(name)) continue
    const s = fs.readFileSync(file, "utf8")
    if (
      /sounds-premium|sounds-free\.js|engine-core\.js|ui-sounds\.js|matPlan|Button press\|t|MSLIDE|OfflineAudioContext|createOscillator\(/.test(
        s,
      )
    )
      throw Error("Unexpected sound source in " + file)
  }
}
console.log("Admin recipe and public map checks passed")
