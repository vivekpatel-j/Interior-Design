// ── Hi3D API Integration ─────────────────────────────────────────────────────
// https://api.hitem3d.ai
// Auth: Basic (client_id:client_secret) → Bearer token → submit task → poll
//
// Updated: generation is now PER-ROOM. Pass any room's rendered image
// (data: URL, remote URL, or File) and get back a textured GLB for that room.
// The artificial 5-minute timeout has been removed — polling continues
// until the task reports success/failed (you can still cancel from the UI
// via the AbortSignal param).

const HI3D_BASE = "https://api.hitem3d.ai";

const HI3D_CLIENT_ID =
  import.meta.env.VITE_HI3D_CLIENT_ID ??
  "kqJeYqXfV4H8pSt4LyxnR_cM3Z1kJTuNeqbCMwKxTSI87yfTrdzu766Dx8t5-6oP";

const HI3D_CLIENT_SECRET =
  import.meta.env.VITE_HI3D_CLIENT_SECRET ??
  "+3bZoDrT31n2Qs+hsOxuPMzh40lC7+NdzIGgmntIhbe34cWxr1scIeZPcmZnMOx6";

export type Hi3DTaskState =
  | "created"
  | "queueing"
  | "processing"
  | "success"
  | "failed";

export interface Hi3DTaskResult {
  task_id: string;
  state: Hi3DTaskState;
  id?: string;
  url?: string; // GLB model URL (valid 1 hour)
  cover_url?: string; // Preview image URL
}

export interface Hi3DSubmitOptions {
  /** "1" geometry only | "2" texture refine | "3" geometry + texture (default) */
  requestType?: "1" | "2" | "3";
  model?: string; // default "hitem3dv2.0"
  resolution?: string; // default "1536"
  face?: string; // default "2000000"
  format?: string; // "2" = GLB (default)
}

// ── Token cache (avoid re-auth on every room generation) ─────────────────────
let cachedToken: { token: string; expiresAt: number } | null = null;

// ── Step 1: Get access token ─────────────────────────────────────────────────
export async function hi3dGetToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const credentials = btoa(`${HI3D_CLIENT_ID}:${HI3D_CLIENT_SECRET}`);

  const res = await fetch(`${HI3D_BASE}/open-api/v1/auth/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();

  if (data.code !== 200) {
    throw new Error(data.message ?? `Hi3D auth failed (code: ${data.code})`);
  }

  const token = data.data.accessToken as string;
  // tokens are typically valid ~1hr server side; refresh a bit early
  cachedToken = { token, expiresAt: Date.now() + 50 * 60 * 1000 };
  return token;
}

// ── Image source helpers ──────────────────────────────────────────────────────

/** Convert a base64 data: URL into a File usable in FormData */
function dataUrlToFile(dataUrl: string, filename: string): File {
  const match = dataUrl.match(/^data:(.*?);base64,(.*)$/);
  if (!match) throw new Error("Invalid data URL provided to Hi3D.");
  const mime = match[1] || "image/png";
  const base64 = match[2];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}

/** Normalize a room image (data URL / remote URL / File) into a File */
export async function resolveImageToFile(
  source: File | string,
  filename = "room.png",
): Promise<File> {
  if (source instanceof File) return source;
  if (source.startsWith("data:")) return dataUrlToFile(source, filename);

  // Remote URL (e.g. Unsplash fallback or hosted render)
  const res = await fetch(source);
  if (!res.ok) throw new Error(`Failed to fetch room image (${res.status})`);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type || "image/jpeg" });
}

// ── Step 2: Submit image → 3D task ───────────────────────────────────────────
export async function hi3dSubmitTask(
  imageSource: File | string,
  accessToken: string,
  onProgress?: (msg: string) => void,
  options: Hi3DSubmitOptions = {},
  filenameHint = "room.png",
): Promise<string> {
  onProgress?.("Preparing room image for Hi3D…");

  const imageFile = await resolveImageToFile(imageSource, filenameHint);

  onProgress?.("Uploading room render to Hi3D…");

  const form = new FormData();
  form.append("images", imageFile, imageFile.name);
  form.append("request_type", options.requestType ?? "3"); // geometry + texture in one go
  form.append("model", options.model ?? "hitem3dv2.0");
  form.append("resolution", options.resolution ?? "1536");
  form.append("face", options.face ?? "2000000");
  form.append("format", options.format ?? "2"); // GLB format for Three.js

  const res = await fetch(`${HI3D_BASE}/open-api/v1/submit-task`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  const data = await res.json();

  if (data.code !== 200) {
    throw new Error(
      data.msg ?? `Hi3D task submission failed (code: ${data.code})`,
    );
  }

  onProgress?.("Task submitted — queued for processing…");
  return data.data.task_id as string;
}

// ── Step 3: Poll task until done (NO TIMEOUT) ────────────────────────────────
export async function hi3dPollTask(
  taskId: string,
  accessToken: string,
  onProgress?: (state: Hi3DTaskState, msg: string) => void,
  intervalMs = 4000,
  signal?: AbortSignal,
): Promise<Hi3DTaskResult> {
  return new Promise((resolve, reject) => {
    let cancelled = false;

    if (signal) {
      signal.addEventListener("abort", () => {
        cancelled = true;
        reject(new Error("Generation cancelled."));
      });
    }

    const poll = async () => {
      if (cancelled) return;

      try {
        const res = await fetch(
          `${HI3D_BASE}/open-api/v1/query-task?task_id=${encodeURIComponent(taskId)}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          },
        );

        const data = await res.json();

        if (data.code !== 200) {
          reject(new Error(data.msg ?? `Query failed (code: ${data.code})`));
          return;
        }

        const result: Hi3DTaskResult = data.data;

        switch (result.state) {
          case "created":
            onProgress?.("created", "Task created, entering queue…");
            break;
          case "queueing":
            onProgress?.("queueing", "Waiting in processing queue…");
            break;
          case "processing":
            onProgress?.("processing", "Generating 3D geometry & textures…");
            break;
          case "success":
            resolve(result);
            return;
          case "failed":
            reject(new Error("Hi3D model generation failed. Please retry."));
            return;
        }

        if (!cancelled) setTimeout(poll, intervalMs);
      } catch (err) {
        if (!cancelled) reject(err);
      }
    };

    poll();
  });
}

// ── All-in-one: token → submit → poll, for a SINGLE ROOM ─────────────────────
export async function hi3dGenerateModelForRoom(
  imageSource: File | string,
  roomId: string,
  onProgress: (stage: string, msg: string) => void,
  options?: Hi3DSubmitOptions,
  signal?: AbortSignal,
): Promise<Hi3DTaskResult> {
  onProgress("auth", "Authenticating with Hi3D…");
  const token = await hi3dGetToken();

  onProgress("submit", "Submitting room render for 3D generation…");
  const taskId = await hi3dSubmitTask(
    imageSource,
    token,
    (msg) => onProgress("submit", msg),
    options,
    `${roomId}.png`,
  );

  onProgress("queueing", "Model is being generated…");
  const result = await hi3dPollTask(
    taskId,
    token,
    (state, msg) => onProgress(state, msg),
    4000,
    signal,
  );

  return result;
}

// ── Backward-compatible alias (kept so existing imports don't break) ─────────
export async function hi3dGenerateModel(
  imageFile: File,
  onProgress: (stage: string, msg: string) => void,
  signal?: AbortSignal,
): Promise<Hi3DTaskResult> {
  return hi3dGenerateModelForRoom(
    imageFile,
    "model",
    onProgress,
    undefined,
    signal,
  );
}
