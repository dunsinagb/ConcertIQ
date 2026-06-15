const BASE = "https://www.lalal.ai/api/v1";
const KEY = process.env.LALAL_API_KEY;

export async function getStemUrl(audioUrl: string): Promise<{ vocalUrl: string | null; instrumentalUrl: string | null }> {
  if (!KEY) return { vocalUrl: null, instrumentalUrl: null };

  try {
    // Step 1: Fetch audio binary from URL
    const audioRes = await fetch(audioUrl);
    if (!audioRes.ok) throw new Error("Could not fetch audio");
    const audioBuffer = await audioRes.arrayBuffer();
    const filename = audioUrl.split("/").pop() || "track.mp3";

    // Step 2: Upload binary to LALAL.AI (returns source_id)
    const uploadRes = await fetch(`${BASE}/upload/`, {
      method: "POST",
      headers: {
        "X-License-Key": KEY,
        "Content-Disposition": `attachment; filename=${filename}`,
        "Content-Type": "audio/mpeg",
      },
      body: audioBuffer,
    });
    const uploadData = await uploadRes.json() as any;
    const sourceId = uploadData?.id;
    if (!sourceId) throw new Error("No source ID returned from LALAL upload");

    // Step 3: Request stem separation (vocals stem)
    const splitRes = await fetch(`${BASE}/split/stem_separator/`, {
      method: "POST",
      headers: {
        "X-License-Key": KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ source_id: sourceId, presets: { stem: "vocals" } }),
    });
    const splitData = await splitRes.json() as any;
    const taskId = splitData?.task_id;
    if (!taskId) throw new Error("No task ID from LALAL split");

    // Step 4: Poll for result (up to 30s)
    for (let i = 0; i < 15; i++) {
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
      const task = checkData?.tasks?.[taskId];
      if (task?.status === "success" || task?.state === "success") {
        return {
          vocalUrl: task?.stem?.vocals?.download_url || task?.stem?.vocals?.url || null,
          instrumentalUrl: task?.stem?.accompaniment?.download_url || task?.stem?.accompaniment?.url || null,
        };
      }
      if (task?.status === "error" || task?.state === "error") {
        throw new Error("LALAL processing failed");
      }
    }
    throw new Error("LALAL timeout after 30s");
  } catch (err) {
    console.error("LALAL error:", err);
    return { vocalUrl: null, instrumentalUrl: null };
  }
}
