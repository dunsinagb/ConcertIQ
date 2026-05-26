const BASE = "https://www.lalal.ai/api";
const KEY = process.env.LALAL_API_KEY;

export async function getStemUrl(audioUrl: string): Promise<{ vocalUrl: string | null }> {
  if (!KEY) return { vocalUrl: null };

  try {
    // Step 1: upload file reference
    const uploadRes = await fetch(`${BASE}/upload/`, {
      method: "POST",
      headers: {
        "Authorization": `license ${KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: audioUrl }),
    });
    const uploadData = await uploadRes.json() as any;
    const id = uploadData?.id;
    if (!id) throw new Error("No upload ID returned");

    // Step 2: request vocal separation
    await fetch(`${BASE}/preview/`, {
      method: "POST",
      headers: {
        "Authorization": `license ${KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, stem: "vocals" }),
    });

    // Step 3: poll for result (max 20s)
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 2000));
      const checkRes = await fetch(`${BASE}/check/?id=${id}`, {
        headers: { "Authorization": `license ${KEY}` },
      });
      const result = await checkRes.json() as any;
      const task = result?.task;
      if (task?.state === "success") {
        return { vocalUrl: task.stem?.vocals?.preview || null };
      }
      if (task?.state === "error") throw new Error("LALAL processing failed");
    }
    throw new Error("LALAL timeout");
  } catch {
    return { vocalUrl: null };
  }
}
