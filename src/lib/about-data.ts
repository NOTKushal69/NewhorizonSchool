import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export type AboutContent = {
  intro: string;
  history: string;
  mission: string;
  vision: string;
  principalMessage: string;
  principalName: string;
  statStudents: string;
  statTeachers: string;
  statPrograms: string;
  statEstablished: string;
  quoteText: string;
  quoteAuthor: string;
};

function mapRow(row: RowDataPacket): AboutContent {
  return {
    intro: row.intro,
    history: row.history,
    mission: row.mission,
    vision: row.vision,
    principalMessage: row.principal_message,
    principalName: row.principal_name,
    statStudents: row.stat_students,
    statTeachers: row.stat_teachers,
    statPrograms: row.stat_programs,
    statEstablished: row.stat_established,
    quoteText: row.quote_text,
    quoteAuthor: row.quote_author,
  };
}

const FALLBACK: AboutContent = {
  intro:
    "Established in 2049 B.S., New Horizon has grown into one of Tansen's respected schools.",
  history:
    "Today the school runs up to Grade XII, offering Science and Management at the higher-secondary level.",
  mission:
    "To provide quality education that helps every child in our community build strong knowledge, good habits and confidence for the future.",
  vision:
    "To be a school that Tansen is proud of — known for disciplined, capable students who succeed academically and contribute to society.",
  principalMessage:
    "At New Horizon, we believe every child can do well when they are taught with care and held to a clear standard.",
  principalName: "The Principal",
  statStudents: "650+",
  statTeachers: "45+",
  statPrograms: "15+",
  statEstablished: "2049 B.S.",
  quoteText: "Education is the most powerful weapon which you can use to change the world.",
  quoteAuthor: "Nelson Mandela",
};

export async function getAboutContent(): Promise<AboutContent> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM about_content WHERE id = 1 LIMIT 1`
  );
  return rows.length ? mapRow(rows[0]) : FALLBACK;
}

export async function updateAboutContent(input: AboutContent): Promise<void> {
  await pool.query(
    `INSERT INTO about_content (
       id, intro, history, mission, vision, principal_message, principal_name,
       stat_students, stat_teachers, stat_programs, stat_established,
       quote_text, quote_author
     ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       intro = VALUES(intro),
       history = VALUES(history),
       mission = VALUES(mission),
       vision = VALUES(vision),
       principal_message = VALUES(principal_message),
       principal_name = VALUES(principal_name),
       stat_students = VALUES(stat_students),
       stat_teachers = VALUES(stat_teachers),
       stat_programs = VALUES(stat_programs),
       stat_established = VALUES(stat_established),
       quote_text = VALUES(quote_text),
       quote_author = VALUES(quote_author)`,
    [
      input.intro,
      input.history,
      input.mission,
      input.vision,
      input.principalMessage,
      input.principalName,
      input.statStudents,
      input.statTeachers,
      input.statPrograms,
      input.statEstablished,
      input.quoteText,
      input.quoteAuthor,
    ]
  );
}

export function normalizeAboutInput(body: unknown): AboutContent | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const intro = str(b.intro);
  const history = str(b.history);
  const mission = str(b.mission);
  const vision = str(b.vision);
  const principalMessage = str(b.principalMessage);

  if (!intro || !history || !mission || !vision || !principalMessage) return null;

  return {
    intro,
    history,
    mission,
    vision,
    principalMessage,
    principalName: str(b.principalName) || "The Principal",
    statStudents: str(b.statStudents),
    statTeachers: str(b.statTeachers),
    statPrograms: str(b.statPrograms),
    statEstablished: str(b.statEstablished),
    quoteText: str(b.quoteText),
    quoteAuthor: str(b.quoteAuthor),
  };
}
