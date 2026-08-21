import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type Notice = {
  id: number;
  title: string;
  body: string;
  category: string;
  dateBS: string;
  pinned: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NoticeInput = {
  title: string;
  body: string;
  category: string;
  dateBS: string;
  pinned: boolean;
  published: boolean;
};

function mapRow(row: RowDataPacket): Notice {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    category: row.category,
    dateBS: row.date_bs,
    pinned: Boolean(row.pinned),
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const LIST_ORDER = "ORDER BY pinned DESC, date_bs DESC, id DESC";

/** Notices visible on the public site. */
export async function getPublishedNotices(): Promise<Notice[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM notices WHERE published = 1 ${LIST_ORDER}`
  );
  return rows.map(mapRow);
}

/** All notices, including drafts — used by the admin dashboard. */
export async function getAllNotices(): Promise<Notice[]> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM notices ${LIST_ORDER}`);
  return rows.map(mapRow);
}

export async function getNoticeById(id: number): Promise<Notice | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM notices WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? mapRow(rows[0]) : null;
}

export async function createNotice(input: NoticeInput): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO notices (title, body, category, date_bs, pinned, published)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      input.body,
      input.category,
      input.dateBS,
      input.pinned ? 1 : 0,
      input.published ? 1 : 0,
    ]
  );
  return result.insertId;
}

export async function updateNotice(id: number, input: NoticeInput): Promise<void> {
  await pool.query(
    `UPDATE notices
     SET title = ?, body = ?, category = ?, date_bs = ?, pinned = ?, published = ?
     WHERE id = ?`,
    [
      input.title,
      input.body,
      input.category,
      input.dateBS,
      input.pinned ? 1 : 0,
      input.published ? 1 : 0,
      id,
    ]
  );
}

export async function deleteNotice(id: number): Promise<void> {
  await pool.query(`DELETE FROM notices WHERE id = ?`, [id]);
}

/** Validates and normalizes raw JSON body from the admin API into a NoticeInput. */
export function normalizeNoticeInput(body: unknown): NoticeInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;

  const title = typeof b.title === "string" ? b.title.trim() : "";
  const text = typeof b.body === "string" ? b.body.trim() : "";
  const category = typeof b.category === "string" ? b.category.trim() : "";
  const dateBS = typeof b.dateBS === "string" ? b.dateBS.trim() : "";

  if (!title || !text || !category || !dateBS) return null;

  return {
    title,
    body: text,
    category,
    dateBS,
    pinned: Boolean(b.pinned),
    published: b.published === undefined ? true : Boolean(b.published),
  };
}
