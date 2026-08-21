import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type GalleryImage = {
  id: number;
  src: string;
  alt: string;
  sortOrder: number;
  createdAt: string;
};

function mapRow(row: RowDataPacket): GalleryImage {
  return {
    id: row.id,
    src: row.src,
    alt: row.alt,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

/** All gallery photos, in display order — used by both the public page and admin. */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM gallery_images ORDER BY sort_order ASC, id ASC`
  );
  return rows.map(mapRow);
}

export async function getGalleryImageById(id: number): Promise<GalleryImage | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM gallery_images WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? mapRow(rows[0]) : null;
}

/** New photos are appended after whatever currently has the highest sort_order. */
export async function createGalleryImage(input: { src: string; alt: string }): Promise<number> {
  const [[{ maxOrder }]] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM gallery_images`
  );
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO gallery_images (src, alt, sort_order) VALUES (?, ?, ?)`,
    [input.src, input.alt, maxOrder + 10]
  );
  return result.insertId;
}

export async function deleteGalleryImage(id: number): Promise<void> {
  await pool.query(`DELETE FROM gallery_images WHERE id = ?`, [id]);
}
