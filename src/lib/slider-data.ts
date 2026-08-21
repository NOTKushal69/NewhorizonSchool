import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type SlideImage = {
  id: number;
  src: string;
  caption: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
};

function mapRow(row: RowDataPacket): SlideImage {
  return {
    id: row.id,
    src: row.src,
    caption: row.caption,
    sortOrder: row.sort_order,
    published: Boolean(row.published),
    createdAt: row.created_at,
  };
}

const LIST_ORDER = "ORDER BY sort_order ASC, id ASC";

export async function getPublishedSlides(): Promise<SlideImage[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM slider_images WHERE published = 1 ${LIST_ORDER}`
  );
  return rows.map(mapRow);
}

export async function getAllSlides(): Promise<SlideImage[]> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM slider_images ${LIST_ORDER}`);
  return rows.map(mapRow);
}

export async function getSlideById(id: number): Promise<SlideImage | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM slider_images WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? mapRow(rows[0]) : null;
}

export async function createSlide(input: { src: string; caption: string }): Promise<number> {
  const [[{ maxOrder }]] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM slider_images`
  );
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO slider_images (src, caption, sort_order) VALUES (?, ?, ?)`,
    [input.src, input.caption, maxOrder + 10]
  );
  return result.insertId;
}

export async function deleteSlide(id: number): Promise<void> {
  await pool.query(`DELETE FROM slider_images WHERE id = ?`, [id]);
}
