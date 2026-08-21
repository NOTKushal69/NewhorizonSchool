import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type SchoolEvent = {
  id: number;
  title: string;
  description: string;
  dateBS: string;
  timeLabel: string;
  location: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EventInput = {
  title: string;
  description: string;
  dateBS: string;
  timeLabel: string;
  location: string;
  published: boolean;
};

function mapRow(row: RowDataPacket): SchoolEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    dateBS: row.date_bs,
    timeLabel: row.time_label,
    location: row.location,
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const LIST_ORDER = "ORDER BY date_bs ASC, id ASC";

export async function getPublishedEvents(): Promise<SchoolEvent[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM events WHERE published = 1 ${LIST_ORDER}`
  );
  return rows.map(mapRow);
}

export async function getAllEvents(): Promise<SchoolEvent[]> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM events ${LIST_ORDER}`);
  return rows.map(mapRow);
}

export async function getEventById(id: number): Promise<SchoolEvent | null> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM events WHERE id = ? LIMIT 1`, [id]);
  return rows.length ? mapRow(rows[0]) : null;
}

export async function createEvent(input: EventInput): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO events (title, description, date_bs, time_label, location, published)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [input.title, input.description, input.dateBS, input.timeLabel, input.location, input.published ? 1 : 0]
  );
  return result.insertId;
}

export async function updateEvent(id: number, input: EventInput): Promise<void> {
  await pool.query(
    `UPDATE events SET title = ?, description = ?, date_bs = ?, time_label = ?, location = ?, published = ?
     WHERE id = ?`,
    [input.title, input.description, input.dateBS, input.timeLabel, input.location, input.published ? 1 : 0, id]
  );
}

export async function deleteEvent(id: number): Promise<void> {
  await pool.query(`DELETE FROM events WHERE id = ?`, [id]);
}

export function normalizeEventInput(body: unknown): EventInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;

  const title = typeof b.title === "string" ? b.title.trim() : "";
  const description = typeof b.description === "string" ? b.description.trim() : "";
  const dateBS = typeof b.dateBS === "string" ? b.dateBS.trim() : "";
  const timeLabel = typeof b.timeLabel === "string" ? b.timeLabel.trim() : "";
  const location = typeof b.location === "string" ? b.location.trim() : "";

  if (!title || !description || !dateBS) return null;

  return {
    title,
    description,
    dateBS,
    timeLabel,
    location,
    published: b.published === undefined ? true : Boolean(b.published),
  };
}
