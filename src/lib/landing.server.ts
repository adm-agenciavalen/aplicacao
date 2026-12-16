import { db, type RowDataPacket } from "./db.server";

/** Public read of the presentation video link; never throws, so the page always renders. */
export async function readVideoUrl(): Promise<string> {
  try {
    const pool = await db();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT value FROM landing_settings WHERE `key` = 'video_url'",
    );
    return rows[0] ? String(rows[0]["value"]) : "";
  } catch (error) {
    console.error("landing_settings read failed", error);
    return "";
  }
}

export async function writeVideoUrl(url: string) {
  const pool = await db();
  await pool.query(
    `INSERT INTO landing_settings (\`key\`, value, updated_at) VALUES ('video_url', ?, UTC_TIMESTAMP(3))
     ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = VALUES(updated_at)`,
    [url],
  );
}
