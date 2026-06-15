const BASE = "https://www.lalal.ai/api/v1";
const KEY = process.env.LALAL_API_KEY;

export async function getStemUrl(audioUrl: string): Promise<{ vocalUrl: string | null; instrumentalUrl: string | null }> {
  if (!KEY) return { vocalUrl: null, instrumentalUrl: null };

  try {
    // Step 1: Fetch audio
    const audioRes = await fetch(audioUrl);
    if (!audioRes.ok) throw new Error(`Could not fetch audio: ${audioRes.status}`);
    const audioBuffer = await audioRes.arrayBuffer();
    const filename = audioUrl.split("/").pop()?.split("?")[0] || "track.mp3";
    console.info(`[lalal] Uploading ${Math.round(audioBuffer.byteLength / 1024)}KB`);

    // Step 2: Upload
    const uploadRes = await fetch(`${BASE}/upload/`, {
      method: "POST",
      headers: {
        "X-License-Key": KEY,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Type": "audio/mpeg",
      },
      body: audioBuffer,
    });
    const uploadData = await uploadRes.json() as any;
    const sourceId = uploadData?.id;
    if (!sourceId) throw new Error(`No source ID. Response: ${JSON.stringify(uploadData)}`);
    console.info(`[lalal] Uploaded — source_id: ${sourceId}`);

    // Step 3: Request stem separation
    const splitRes = await fetch(`${BASE}/split/stem_separator/`, {
      method: "POST",
      headers: { "X-License-Key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ source_id: sourceId, presets: { stem: "vocals" } }),
    });
    const splitData = await splitRes.json() as any;
    const taskId = splitData?.task_id;
    if (!taskId) throw new Error(`No task ID. Response: ${JSON.stringify(splitData)}`);
    console.info(`[lalal] Processing — task_id: ${taskId}`);

    // Step 4: Poll up to 120s (40 × 3s)
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 3000));

      const checkRes = await fetch(`${BASE}/check/`, {
        method: "POST",
        headers: { "X-License-Key": KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ task_ids: [taskId] }),
      });
      const checkData = await checkRes.json() as any;

      // Response: { result: { [taskId]: { status, result: { tracks: [{label, url}] } } } }
      const task = checkData?.result?.[taskId] ?? checkData?.tasks?.[taskId];
      const status = task?.status;

      if (i % 5 === 0) console.info(`[lalal] Poll ${i + 1}/40 — status: ${status ?? "?"}`);

      if (status === "success") {
        const tracks: Array<{ label: string; url: string }> = task?.result?.tracks ?? [];
        const vocalUrl       = tracks.find(t => t.label === "vocals")?.url       ?? null;
        const instrumentalUrl = tracks.find(t => t.label === "no_vocals")?.url   ?? null;
        console.info(`[lalal] Done — vocal: ${vocalUrl ? "✓" : "null"}, instrumental: ${instrumentalUrl ? "✓" : "null"}`);
        return { vocalUrl, instrumentalUrl };
      }

      if (status === "error") {
        throw new Error(`LALAL processing failed: ${JSON.stringify(task)}`);
      }
    }

    throw new Error("LALAL timeout after 120s");
  } catch (err) {
    console.error("[lalal] error:", err);
    return { vocalUrl: null, instrumentalUrl: null };
  }
}
