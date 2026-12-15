import ExcelJS from "exceljs";

export type ImportTemplateReference = {
  eventTitle?: string;
  groups?: string[];
  tables?: string[];
};

export const importTemplateColumns = [
  { header: "nombre", width: 28, hint: "Nombre del invitado o familia", example: "Familia Pérez" },
  { header: "email", width: 30, hint: "Correo (opcional)", example: "familia@correo.com" },
  { header: "telefono", width: 20, hint: "Teléfono (opcional)", example: "+52 656 000 0000" },
  { header: "grupo", width: 24, hint: "Grupo o familia (opcional)", example: "Familia Pérez" },
  { header: "pases", width: 10, hint: "Pases otorgados (0 a 50)", example: "4" },
  { header: "mesa", width: 16, hint: "Mesa asignada (opcional)", example: "Mesa 1" },
  { header: "notas", width: 34, hint: "Alergias o notas (opcional)", example: "Sin alergias" },
] as const;

const exampleRows = [
  [
    "Familia Pérez",
    "familia.perez@correo.com",
    "+52 656 000 0000",
    "Familia Pérez",
    4,
    "Mesa 1",
    "Ejemplo de fila. Reemplázala por tus invitados.",
  ],
  [
    "Sofía Ramírez",
    "sofia@correo.com",
    "+52 614 000 0000",
    "Amigas",
    2,
    "Mesa 3",
    "Menú vegetariano",
  ],
] as const;

const colors = {
  ink: "FF2E2A25",
  header: "FF47513F",
  headerText: "FFFFFFFF",
  soft: "FFF4F6F2",
  gold: "FFB08D57",
  line: "FFE5E7EB",
  muted: "FF6B756C",
};

function styleHeaderRow(row: ExcelJS.Row) {
  row.height = 22;
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: colors.headerText }, size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: colors.header } };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      bottom: { style: "thin", color: { argb: colors.gold } },
    };
  });
}

function addReferenceSheet(workbook: ExcelJS.Workbook, name: string, header: string, values: string[]) {
  const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = [{ header, width: 36 }];
  styleHeaderRow(sheet.getRow(1));

  for (const value of values) {
    const row = sheet.addRow([value]);
    row.getCell(1).font = { color: { argb: colors.ink } };
  }
}

export function buildImportWorkbook(reference: ImportTemplateReference = {}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Invitaciones";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Invitados", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = importTemplateColumns.map((column) => ({
    header: column.header,
    key: column.header,
    width: column.width,
  }));

  styleHeaderRow(sheet.getRow(1));

  for (const row of exampleRows) {
    const added = sheet.addRow([...row]);
    added.eachCell((cell) => {
      cell.font = { color: { argb: colors.muted }, italic: true };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: colors.soft } };
      cell.border = {
        bottom: { style: "hair", color: { argb: colors.line } },
      };
    });
  }

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: importTemplateColumns.length },
  };

  const validations = (
    sheet as unknown as {
      dataValidations: {
        add(range: string, validation: Record<string, unknown>): void;
      };
    }
  ).dataValidations;

  validations.add(`E2:E${1000 + 1}`, {
    type: "whole",
    operator: "between",
    allowBlank: false,
    showErrorMessage: true,
    errorTitle: "Pases inválidos",
    error: "Usa un número entero entre 0 y 50.",
    formulae: [0, 50],
  });

  const instructions = workbook.addWorksheet("Instrucciones");
  instructions.columns = [
    { width: 22 },
    { width: 54 },
    { width: 32 },
  ];

  const title = instructions.addRow(["Plantilla de invitados"]);
  title.font = { bold: true, size: 16, color: { argb: colors.ink } };

  const subtitle = instructions.addRow([
    reference.eventTitle
      ? `Evento: ${reference.eventTitle}`
      : "Importa invitados por CSV o Excel. Máximo 1,000 filas / 2 MB.",
  ]);
  subtitle.font = { color: { argb: colors.muted }, italic: true };

  instructions.addRow([]);

  const header = instructions.addRow(["Columna", "Qué escribir", "Ejemplo"]);
  styleHeaderRow(header);

  for (const column of importTemplateColumns) {
    const row = instructions.addRow([column.header, column.hint, column.example]);
    row.getCell(1).font = { bold: true, color: { argb: colors.ink } };
    row.getCell(2).font = { color: { argb: colors.ink } };
    row.getCell(3).font = { color: { argb: colors.muted } };
  }

  instructions.addRow([]);
  const notes = [
    "El nombre es obligatorio; los demás campos son opcionales.",
    "Pases: número entero entre 0 y 50 (por defecto 1).",
    "Máximo 1,000 filas por importación. El archivo no debe superar 2 MB.",
    "Se deduplica por correo dentro del mismo evento.",
    "Los enlaces de invitación se generan al importar y se descargan una sola vez.",
  ];
  for (const note of notes) {
    const row = instructions.addRow([`• ${note}`]);
    row.font = { color: { argb: colors.muted } };
    instructions.mergeCells(row.number, 1, row.number, 3);
  }

  const groups = (reference.groups ?? []).filter(Boolean);
  if (groups.length > 0) {
    addReferenceSheet(workbook, "Grupos", "Grupo", groups);
  }

  const tables = (reference.tables ?? []).filter(Boolean);
  if (tables.length > 0) {
    addReferenceSheet(workbook, "Mesas", "Mesa", tables);
  }

  return workbook;
}

export async function buildImportTemplateBuffer(reference: ImportTemplateReference = {}) {
  const workbook = buildImportWorkbook(reference);
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}
