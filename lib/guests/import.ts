import ExcelJS from "exceljs";
import Papa from "papaparse";
import { z } from "zod";
import { optionalEmail, optionalText } from "@/lib/validation/common";

export const MAX_IMPORT_ROWS = 1000;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export const importRowSchema = z.object({
  full_name: z.string().trim().min(1, "El nombre es obligatorio").max(160),
  email: optionalEmail,
  phone: optionalText,
  group_name: optionalText,
  passes_granted: z.coerce.number().int().min(0).max(50),
  table_name: optionalText,
  notes: optionalText,
});

export type ImportRow = z.infer<typeof importRowSchema>;

export type ImportRowError = {
  row: number;
  message: string;
};

export type ParsedImport = {
  rows: ImportRow[];
  errors: ImportRowError[];
  total: number;
};

const fieldAliases = {
  full_name: ["nombre", "name", "full_name", "invitado", "festejado", "festejados"],
  email: ["email", "correo", "correo_electronico", "mail"],
  phone: ["telefono", "phone", "celular", "whatsapp"],
  group_name: ["grupo", "group", "familia"],
  passes_granted: ["pases", "passes", "passes_granted", "pases_otorgados", "pases_otorgado"],
  table_name: ["mesa", "table", "table_name"],
  notes: ["notas", "notes", "observaciones"],
} as const;

type Field = keyof typeof fieldAliases;

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function buildAliasMap() {
  const map = new Map<string, Field>();
  for (const [field, aliases] of Object.entries(fieldAliases) as Array<
    [Field, readonly string[]]
  >) {
    for (const alias of aliases) {
      map.set(normalizeHeader(alias), field);
    }
  }
  return map;
}

const aliasMap = buildAliasMap();

function parseMatrix(matrix: unknown[][]): ParsedImport {
  const headerRow = matrix[0];
  if (!headerRow || headerRow.length === 0) {
    throw new Error("El archivo no tiene encabezados.");
  }

  const columnIndex = new Map<Field, number>();
  headerRow.forEach((cell, index) => {
    const field = aliasMap.get(normalizeHeader(String(cell ?? "")));
    if (field && !columnIndex.has(field)) {
      columnIndex.set(field, index);
    }
  });

  if (!columnIndex.has("full_name")) {
    throw new Error("Falta la columna obligatoria: nombre.");
  }

  const rows: ImportRow[] = [];
  const errors: ImportRowError[] = [];
  let total = 0;

  for (let index = 1; index < matrix.length; index += 1) {
    const row = matrix[index] ?? [];
    const rowNumber = index + 1;

    const value = (field: Field) => {
      const column = columnIndex.get(field);
      if (column === undefined) return "";
      return String(row[column] ?? "").trim();
    };

    const fullName = value("full_name");
    const email = value("email");
    const phone = value("phone");
    const groupName = value("group_name");
    const passesRaw = value("passes_granted");
    const tableName = value("table_name");
    const notes = value("notes");

    if (!fullName && !email && !phone && !groupName && !tableName && !notes) {
      continue;
    }

    total += 1;
    if (total > MAX_IMPORT_ROWS) {
      errors.push({
        row: rowNumber,
        message: `Máximo ${MAX_IMPORT_ROWS} filas por importación.`,
      });
      break;
    }

    const parsed = importRowSchema.safeParse({
      full_name: fullName,
      email: email || undefined,
      phone: phone || undefined,
      group_name: groupName || undefined,
      passes_granted: passesRaw || "1",
      table_name: tableName || undefined,
      notes: notes || undefined,
    });

    if (!parsed.success) {
      errors.push({
        row: rowNumber,
        message: parsed.error.issues.map((issue) => issue.message).join("; "),
      });
      continue;
    }

    rows.push(parsed.data);
  }

  return { rows, errors, total };
}

export async function parseImportFile(file: File): Promise<ParsedImport> {
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error("El archivo supera los 2 MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "csv") {
    const text = await file.text();
    const parsed = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      throw new Error(parsed.errors[0]?.message ?? "No se pudo leer el CSV.");
    }
    return parseMatrix(parsed.data);
  }

  if (extension === "xlsx") {
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(
      buffer as unknown as Parameters<typeof workbook.xlsx.load>[0],
    );
    const sheet = workbook.worksheets[0];
    if (!sheet) {
      throw new Error("El archivo no tiene hojas.");
    }

    const matrix: string[][] = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const values: string[] = [];
      for (let column = 1; column <= sheet.columnCount; column += 1) {
        values.push(row.getCell(column).text ?? "");
      }
      matrix.push(values);
    });

    return parseMatrix(matrix);
  }

  throw new Error("Formato no soportado. Usa .csv o .xlsx.");
}

export function toCsvValue(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}
