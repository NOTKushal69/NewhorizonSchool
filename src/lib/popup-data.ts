import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type PopupSettings = {
  enabled: boolean;
  imageSrc: string;
  linkUrl: string;
};

const FALLBACK: PopupSettings = {
  enabled: true,
  imageSrc: "/announcement.jpg",
  linkUrl: "/admissions",
};

function mapRow(row: RowDataPacket): PopupSettings {
  return {
    enabled: Boolean(row.enabled),
    imageSrc: row.image_src,
    linkUrl: row.link_url,
  };
}

export async function getPopupSettings(): Promise<PopupSettings> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM popup_settings WHERE id = 1 LIMIT 1`
  );
  return rows.length ? mapRow(rows[0]) : FALLBACK;
}

export async function updatePopupSettings(input: PopupSettings): Promise<void> {
  await pool.query(
    `INSERT INTO popup_settings (id, enabled, image_src, link_url)
     VALUES (1, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       enabled = VALUES(enabled),
       image_src = VALUES(image_src),
       link_url = VALUES(link_url)`,
    [input.enabled ? 1 : 0, input.imageSrc, input.linkUrl]
  );
}
