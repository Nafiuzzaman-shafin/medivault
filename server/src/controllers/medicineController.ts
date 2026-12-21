import { Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";

interface MedicineRow extends RowDataPacket {
  id: number;
  name: string;
  generic_name: string;
  brand: string;
  strength: string;
  category: string;
  price: number;
  stock_qty: number;
  low_stock_threshold: number;
  expiry_date: string;
  requires_prescription: number;
  image_url: string | null;
  description: string | null;
  created_at: string;
  symptoms_csv: string | null;
  symptom_ids_csv: string | null;
  days_until_expiry: number;
}

export function formatMedicineRow(row: MedicineRow) {
  const daysUntilExpiry = Number(row.days_until_expiry);
  const isExpired = daysUntilExpiry < 0;
  const isExpiringSoon = !isExpired && daysUntilExpiry <= 30;
  const isOutOfStock = row.stock_qty <= 0;
  const isLowStock = !isOutOfStock && row.stock_qty <= row.low_stock_threshold;

  return {
    id: row.id,
    name: row.name,
    generic_name: row.generic_name,
    brand: row.brand,
    strength: row.strength,
    category: row.category,
    price: Number(row.price),
    stock_qty: Number(row.stock_qty),
    low_stock_threshold: Number(row.low_stock_threshold),
    expiry_date:
      typeof row.expiry_date === "string"
        ? row.expiry_date.slice(0, 10)
        : new Date(row.expiry_date).toISOString().slice(0, 10),
    requires_prescription: Boolean(row.requires_prescription),
    image_url: row.image_url,
    description: row.description,
    created_at: row.created_at,
    symptoms: row.symptoms_csv
      ? row.symptoms_csv.split("||").filter(Boolean)
      : [],
    symptom_ids: row.symptom_ids_csv
      ? row.symptom_ids_csv
          .split(",")
          .map((id) => Number(id))
          .filter((id) => !Number.isNaN(id))
      : [],
    days_until_expiry: daysUntilExpiry,
    is_expired: isExpired,
    is_expiring_soon: isExpiringSoon,
    is_out_of_stock: isOutOfStock,
    is_low_stock: isLowStock,
  };
}

export const MEDICINE_BASE_SELECT = `
  SELECT
    m.id,
    m.name,
    m.generic_name,
    m.brand,
    m.strength,
    m.category,
    m.price,
    m.stock_qty,
    m.low_stock_threshold,
    DATE_FORMAT(m.expiry_date, '%Y-%m-%d') AS expiry_date,
    m.requires_prescription,
    m.image_url,
    m.description,
    m.created_at,
    DATEDIFF(m.expiry_date, CURDATE()) AS days_until_expiry,
    GROUP_CONCAT(DISTINCT s.name ORDER BY s.name SEPARATOR '||') AS symptoms_csv,
    GROUP_CONCAT(DISTINCT s.id ORDER BY s.id SEPARATOR ',') AS symptom_ids_csv
  FROM medicines m
  LEFT JOIN medicine_symptoms ms ON ms.medicine_id = m.id
  LEFT JOIN symptoms s ON s.id = ms.symptom_id
`;

export async function listMedicines(req: Request, res: Response) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const symptom = typeof req.query.symptom === "string" ? req.query.symptom.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const rx = typeof req.query.rx === "string" ? req.query.rx.trim() : "";
  const inStock = req.query.inStock === "true";
  const sort = typeof req.query.sort === "string" ? req.query.sort : "name";

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (search) {
    const like = `%${search}%`;
    conditions.push(`(
      m.name LIKE ?
      OR m.generic_name LIKE ?
      OR m.brand LIKE ?
      OR m.category LIKE ?
      OR EXISTS (
        SELECT 1
        FROM medicine_symptoms ms2
        INNER JOIN symptoms s2 ON s2.id = ms2.symptom_id
        WHERE ms2.medicine_id = m.id AND s2.name LIKE ?
      )
    )`);
    params.push(like, like, like, like, like);
  }

  if (symptom) {
    conditions.push(`EXISTS (
      SELECT 1
      FROM medicine_symptoms ms3
      INNER JOIN symptoms s3 ON s3.id = ms3.symptom_id
      WHERE ms3.medicine_id = m.id AND LOWER(s3.name) = LOWER(?)
    )`);
    params.push(symptom);
  }

  if (category) {
    conditions.push("LOWER(m.category) = LOWER(?)");
    params.push(category);
  }

  if (rx === "true") {
    conditions.push("m.requires_prescription = TRUE");
  } else if (rx === "false") {
    conditions.push("m.requires_prescription = FALSE");
  }

  if (inStock) {
    conditions.push("m.stock_qty > 0 AND m.expiry_date >= CURDATE()");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = "m.name ASC";
  if (sort === "price_asc") orderBy = "m.price ASC";
  else if (sort === "price_desc") orderBy = "m.price DESC";
  else if (sort === "expiry") orderBy = "m.expiry_date ASC";

  const [rows] = await pool.execute<MedicineRow[]>(
    `${MEDICINE_BASE_SELECT} ${whereClause} GROUP BY m.id ORDER BY ${orderBy}`,
    params,
  );

  res.json({
    success: true,
    data: { medicines: rows.map(formatMedicineRow) },
  });
}

export async function getMedicineCategories(_req: Request, res: Response) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT DISTINCT category FROM medicines ORDER BY category ASC",
  );
  res.json({
    success: true,
    data: { categories: rows.map((r) => String(r.category)) },
  });
}

export async function getMedicineById(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ success: false, message: "Invalid medicine ID." });
    return;
  }

  const [rows] = await pool.execute<MedicineRow[]>(
    `${MEDICINE_BASE_SELECT} WHERE m.id = ? GROUP BY m.id LIMIT 1`,
    [id],
  );

  if (rows.length === 0) {
    res.status(404).json({ success: false, message: "Medicine not found." });
    return;
  }

  const medicine = formatMedicineRow(rows[0]);

  const [relatedRows] = await pool.execute<MedicineRow[]>(
    `${MEDICINE_BASE_SELECT}
     WHERE m.id != ? AND m.category = ? AND m.expiry_date >= CURDATE() AND m.stock_qty > 0
     GROUP BY m.id
     ORDER BY m.name ASC
     LIMIT 4`,
    [id, medicine.category],
  );

  res.json({
    success: true,
    data: {
      medicine,
      related: relatedRows.map(formatMedicineRow),
    },
  });
}

export async function listSymptoms(_req: Request, res: Response) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT s.id, s.name, COUNT(ms.medicine_id) AS medicine_count
     FROM symptoms s
     LEFT JOIN medicine_symptoms ms ON ms.symptom_id = s.id
     GROUP BY s.id
     ORDER BY s.name ASC`,
  );

  res.json({
    success: true,
    data: {
      symptoms: rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        medicine_count: Number(r.medicine_count),
      })),
    },
  });
}
