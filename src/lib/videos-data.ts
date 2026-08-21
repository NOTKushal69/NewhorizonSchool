import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type Video = {
  id: number;
  title: string;
  youtubeId: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
};

function mapRow(row: RowDataPacket): Video {
  return {
    id: row.id,
    title: row.title,
    youtubeId: row.youtube_id,
    sortOrder: row.sort_order,
    published: Boolean(row.published),
    createdAt: row.created_at,
  };
}

const LIST_ORDER = "ORDER BY sort_order DESC, id DESC";

export async function getPublishedVideos(): Promise<Video[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM videos WHERE published = 1 ${LIST_ORDER}`
  );
  return rows.map(mapRow);
}

export async function getAllVideos(): Promise<Video[]> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM videos ${LIST_ORDER}`);
  return rows.map(mapRow);
}

export async function createVideo(input: { title: string; youtubeId: string }): Promise<number> {
  const [[{ maxOrder }]] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM videos`
  );
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO videos (title, youtube_id, sort_order) VALUES (?, ?, ?)`,
    [input.title, input.youtubeId, maxOrder + 10]
  );
  return result.insertId;
}

export async function deleteVideo(id: number): Promise<void> {
  await pool.query(`DELETE FROM videos WHERE id = ?`, [id]);
}

export async function setVideoPublished(id: number, published: boolean): Promise<void> {
  await pool.query(`UPDATE videos SET published = ? WHERE id = ?`, [published ? 1 : 0, id]);
}

/**
 * Accepts a full YouTube URL (watch, youtu.be, shorts, embed) or a bare
 * 11-character video ID, and returns just the video ID. Returns null if it
 * doesn't look like a valid YouTube reference.
 */
export function parseYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.hostname === "youtu.be") {
      const id = url.pathname.slice(1);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      if (url.searchParams.has("v")) {
        const id = url.searchParams.get("v")!;
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      const match = url.pathname.match(/\/(embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}
