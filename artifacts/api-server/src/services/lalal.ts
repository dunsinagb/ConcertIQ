const BASE = "https://www.lalal.ai/api/v1";
const KEY = process.env.LALAL_API_KEY;

export async function getStemUrl(audioUrl: string): Promise<{ vocalUrl: string | null; instrumentalUrl: string | null }> {
  if (!KEY) return { vocalUrl: null, instrumentalUrl: null };

  try {
    // Step 1: Fetch audio binary from URL
    const audioRes = await fetch(audioUrl);
    if (!audioRes.ok) throw new Error(`Could not fetch audio: ${audioRes.status}`);
    const audioBuffer = await audioRes.arrayBuffer();
    const filename = audioUrl.split("/").pop()?.split("?")[0] || "track.mp3";
    console.info(`[lalal] Uploading ${Math.round(audioBuffer.byteLength / 1024)}KB — ${filename}`);

    // Step 2: Upload to LALAL.AI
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
    console.info(`[lalal] Upload response:`, JSON.stringify(uploadData).slice(0, 200));

    const sourceId = uploadData?.id;
    if (!sourceId) throw new Error(`No source ID from LALAL upload. Response: ${JSON.stringify(uploadData)}`);

    // Step 3: Request stem separation
    const splitRes = await fetch(`${BASE}/split/stem_separator/`, {
      method: "POST",
      headers: {
        "X-License-Key": KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ source_id: sourceId, presets: { stem: "vocals" } }),
    });
    const splitData = await splitRes.json() as any;
    console.info(`[lalal] Split response:`, JSON.stringify(splitData).slice(0, 200));

    const taskId = splitData?.task_id;
    if (!taskId) throw new Error(`No task ID from LALAL split. Response: ${JSON.stringify(splitData)}`);

    // Step 4: Poll for result — up to 90s (45 × 2s)
    for (let i = 0; i < 45; i++) {
      await new Promise(r => setTimeout(r, 2000));

      const checkRes = await fetch(`${BASE}/check/`, {
        method: "POST",
        headers: {
          "X-License-Key": KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ task_ids: [taskId] }),
      });
      const checkData = await checkRes.json() as any;

      // Log the first poll response to see the real shape
      if (i === 0) {
        console.info(`[lalal] First check response:`, JSON.stringify(checkData).slice(0, 500));
      }

      // Lalal.ai may nest tasks under "tasks" or "result"
      const task = checkData?.tasks?.[taskId] ?? checkData?.result?.[taskId] ?? checkData?.[taskId];
      const status = task?.status ?? task?.state;

      if (i % 5 === 0) {
        console.info(`[lalal] Poll ${i + 1}/45 — status: ${status ?? "unknown"}`);
      }

      if (status === "success") {
        // Try every known field path for the URLs
        const vocalUrl =
          task?.stem?.vocals?.download_url ??
          task?.stem?.vocals?.url ??
          task?.stem?.voice?.download_url ??
          task?.stem?.voice?.url ??
          null;

        const instrumentalUrl =
          task?.stem?.accompaniment?.download_url ??
          task?.stem?.accompaniment?.url ??
          task?.stem?.no_voice?.download_url ??
          task?.stem?.no_voice?.url ??
          null;

        console.info(`[lalal] Done — vocal: ${vocalUrl ? "found" : "null"}, instrumental: ${instrumentalUrl ? "found" : "null"}`);
        return { vocalUrl, instrumentalUrl };
      }

      if (status === "error") {
        throw new Error(`LALAL processing failed: ${JSON.stringify(task)}`);
      }
    }

    throw new Error("LALAL timeout after 90s");
  } catch (err) {
    console.error("[lalal] error:", err);
    return { vocalUrl: null, instrumentalUrl: null };
  }
}
