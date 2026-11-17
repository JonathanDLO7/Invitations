import ExcelJS from "exceljs";
import { formatDateTime, formatShortDate } from "@/lib/format";
import type { ReportCheckin, ReportGuest } from "./report";

export type ExportableReport = {
  event: {
    id: string;
    title: string;
    slug?: string | null;
    event_date?: string;
    timezone?: string;
    status?: string;
    ceremony_name?: string | null;
    reception_name?: string | null;
  };
  guests: ReportGuest[];
  checkins: ReportCheckin[];
  groupNames: Map<string, string>;
};

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

const statusFills = {
  confirmed: "FFE8F3E9",
  pending: "FFFDF3DA",
  declined: "FFFBE7E7",
} as const;

const colors = {
  ink: "FF2E2A25",
  sage: "FF47513F",
  muted: "FF6B756C",
  line: "FFE5E7EB",
  soft: "FFF6F7F5",
  gold: "FFB08D57",
  white: "FFFFFFFF",
};

function csvValue(value: unknown) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function formatDate(value: string | null | undefined, timezone?: string) {
  if (!value) return "—";
  return timezone ? formatShortDate(value, timezone) : value;
}

function formatTimestamp(value: string | null | undefined, timezone?: string) {
  if (!value) return "—";
  return timezone ? formatDateTime(value, timezone) : value;
}

function statusLabel(status: string | undefined) {
  if (!status) return "—";
  return status === "active" ? "Activo" : status === "draft" ? "Borrador" : "Cerrado";
}

function buildGroupRows(report: ExportableReport) {
  const map = new Map<
    string,
    { name: string; guests: number; confirmedPasses: number; checkedGuests: number; checkedPasses: number }
  >();

  for (const guest of report.guests) {
    const key = guest.group_id ?? "none";
    const name = guest.group_id ? report.groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo";
    const row =
      map.get(key) ??
      { name, guests: 0, confirmedPasses: 0, checkedGuests: 0, checkedPasses: 0 };
    row.guests += 1;
    row.confirmedPasses += guest.passes_confirmed;
    row.checkedPasses += guest.checked_in_passes;
    if (guest.checked_in_passes > 0) row.checkedGuests += 1;
    map.set(key, row);
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function buildTableRows(report: ExportableReport) {
  const map = new Map<
    string,
    { name: string; guests: number; checkedGuests: number; checkedPasses: number }
  >();

  for (const guest of report.guests) {
    const name = guest.table_name?.trim() || "Sin mesa";
    const row = map.get(name) ?? { name, guests: 0, checkedGuests: 0, checkedPasses: 0 };
    row.guests += 1;
    row.checkedPasses += guest.checked_in_passes;
    if (guest.checked_in_passes > 0) row.checkedGuests += 1;
    map.set(name, row);
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function styleTitle(
  sheet: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  lastColumn: string,
) {
  sheet.mergeCells(`A1:${lastColumn}1`);
  sheet.getCell("A1").value = title;
  sheet.getCell("A1").font = { bold: true, size: 18, color: { argb: colors.ink } };

  sheet.mergeCells(`A2:${lastColumn}2`);
  sheet.getCell("A2").value = subtitle;
  sheet.getCell("A2").font = { size: 12, bold: true, color: { argb: colors.sage } };

  sheet.getRow(1).height = 26;
  sheet.getRow(2).height = 20;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: colors.sage } };
    cell.font = { bold: true, size: 10, color: { argb: colors.white } };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = { bottom: { style: "thin", color: { argb: colors.sage } } };
  });
}

function styleBodyRow(row: ExcelJS.Row, index: number) {
  if (index % 2 === 1) {
    row.eachCell((cell) => {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: colors.soft } };
    });
  }

  row.eachCell((cell) => {
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = { bottom: { style: "hair", color: { argb: colors.line } } };
  });
}

function setWidths(sheet: ExcelJS.Worksheet, widths: number[]) {
  widths.forEach((width, index) => {
    sheet.getColumn(index + 1).width = width;
  });
}

function addEmptyNote(sheet: ExcelJS.Worksheet, row: number, lastColumn: number, text: string) {
  sheet.mergeCells(row, 1, row, lastColumn);
  const cell = sheet.getCell(row, 1);
  cell.value = text;
  cell.font = { italic: true, color: { argb: colors.muted } };
  cell.alignment = { horizontal: "center", vertical: "middle" };
  sheet.getRow(row).height = 28;
}

function buildReportWorkbook(report: ExportableReport) {
  const { event, guests, checkins, groupNames } = report;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Invitaciones";
  workbook.created = new Date();
  workbook.modified = new Date();

  const summary = workbook.addWorksheet("Resumen", { views: [{ showGridLines: false }] });
  styleTitle(summary, "Reporte de evento", event.title, "D");
  summary.getCell("A4").value = "Fecha del evento";
  summary.getCell("B4").value = formatDate(event.event_date, event.timezone);
  summary.getCell("C4").value = "Estado";
  summary.getCell("D4").value = statusLabel(event.status);
  summary.getCell("A5").value = "Generado";
  summary.getCell("B5").value = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());

  const summaryRows: Array<[string, number | string]> = [
    ["Invitados", guests.length],
    ["Pases otorgados", guests.reduce((sum, guest) => sum + guest.passes_granted, 0)],
    ["Pases confirmados", guests.reduce((sum, guest) => sum + guest.passes_confirmed, 0)],
    ["Pases con check-in", guests.reduce((sum, guest) => sum + guest.checked_in_passes, 0)],
    ["Invitados con check-in", guests.filter((guest) => guest.checked_in_passes > 0).length],
    ["Check-ins registrados", checkins.length],
    ["Confirmados", guests.filter((guest) => guest.rsvp_status === "confirmed").length],
    ["Pendientes", guests.filter((guest) => guest.rsvp_status === "pending").length],
    ["Declinados", guests.filter((guest) => guest.rsvp_status === "declined").length],
  ];

  const summaryHeader = summary.getRow(7);
  summaryHeader.values = ["Métrica", "Valor"];
  styleHeaderRow(summaryHeader);
  summaryRows.forEach(([label, value], index) => {
    const row = summary.getRow(8 + index);
    row.values = [label, value];
    styleBodyRow(row, index);
  });
  summary.getCell("A4").font = { color: { argb: colors.muted } };
  summary.getCell("C4").font = { color: { argb: colors.muted } };
  summary.getCell("A5").font = { color: { argb: colors.muted } };
  setWidths(summary, [26, 24, 18, 24]);

  const guestsSheet = workbook.addWorksheet("Invitados", {
    views: [{ state: "frozen", ySplit: 3 }],
  });
  styleTitle(
    guestsSheet,
    "Invitados",
    "Listado completo con confirmaciones y check-in",
    "K",
  );
  const guestHeaders = [
    "Nombre",
    "Email",
    "Teléfono",
    "Grupo",
    "Mesa",
    "Pases otorgados",
    "Pases confirmados",
    "Pases pendientes",
    "Estado",
    "Check-in",
    "Pases registrados",
  ];
  const guestHeader = guestsSheet.getRow(3);
  guestHeader.values = guestHeaders;
  styleHeaderRow(guestHeader);

  guests.forEach((guest, index) => {
    const row = guestsSheet.getRow(4 + index);
    row.values = [
      guest.full_name,
      guest.email ?? "",
      guest.phone ?? "",
      guest.group_id ? groupNames.get(guest.group_id) ?? "" : "",
      guest.table_name ?? "",
      guest.passes_granted,
      guest.passes_confirmed,
      Math.max(guest.passes_confirmed - guest.checked_in_passes, 0),
      statusLabels[guest.rsvp_status],
      formatTimestamp(guest.checked_in_at, event.timezone),
      guest.checked_in_passes,
    ];
    styleBodyRow(row, index);
    row.getCell(9).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: statusFills[guest.rsvp_status] },
    };
    row.getCell(9).font = { color: { argb: colors.ink } };
    [6, 7, 8, 11].forEach((column) => {
      row.getCell(column).alignment = { horizontal: "center", vertical: "middle" };
    });
  });

  if (guests.length > 0) {
    guestsSheet.autoFilter = { from: "A3", to: `K${3 + guests.length}` };
  } else {
    addEmptyNote(guestsSheet, 4, guestHeaders.length, "Sin invitados registrados.");
  }
  setWidths(guestsSheet, [28, 30, 18, 22, 18, 16, 18, 18, 14, 20, 18]);

  const checkinsSheet = workbook.addWorksheet("Check-ins", {
    views: [{ state: "frozen", ySplit: 3 }],
  });
  styleTitle(checkinsSheet, "Check-ins", "Registros individuales de ingreso", "D");
  const checkinHeader = checkinsSheet.getRow(3);
  checkinHeader.values = ["Invitado", "Pases", "Método", "Fecha"];
  styleHeaderRow(checkinHeader);
  const guestNames = new Map(guests.map((guest) => [guest.id, guest.full_name]));
  checkins.forEach((checkin, index) => {
    const row = checkinsSheet.getRow(4 + index);
    row.values = [
      guestNames.get(checkin.guest_id) ?? "Invitado",
      checkin.passes,
      checkin.method === "qr" ? "QR" : "Manual",
      formatTimestamp(checkin.created_at, event.timezone),
    ];
    styleBodyRow(row, index);
    row.getCell(2).alignment = { horizontal: "center", vertical: "middle" };
  });
  if (checkins.length > 0) {
    checkinsSheet.autoFilter = { from: "A3", to: `D${3 + checkins.length}` };
  } else {
    addEmptyNote(checkinsSheet, 4, 4, "Sin check-ins registrados.");
  }
  setWidths(checkinsSheet, [30, 12, 14, 24]);

  const groupsSheet = workbook.addWorksheet("Por grupo", {
    views: [{ state: "frozen", ySplit: 3 }],
  });
  styleTitle(groupsSheet, "Avance por grupo", "Invitados, confirmaciones y check-in", "E");
  const groupHeader = groupsSheet.getRow(3);
  groupHeader.values = ["Grupo", "Invitados", "Pases confirmados", "Invitados con check-in", "Pases con check-in"];
  styleHeaderRow(groupHeader);
  buildGroupRows(report).forEach((group, index) => {
    const row = groupsSheet.getRow(4 + index);
    row.values = [group.name, group.guests, group.confirmedPasses, group.checkedGuests, group.checkedPasses];
    styleBodyRow(row, index);
  });
  setWidths(groupsSheet, [28, 14, 20, 22, 22]);

  const tablesSheet = workbook.addWorksheet("Por mesa", {
    views: [{ state: "frozen", ySplit: 3 }],
  });
  styleTitle(tablesSheet, "Avance por mesa", "Invitados y check-in por mesa", "D");
  const tableHeader = tablesSheet.getRow(3);
  tableHeader.values = ["Mesa", "Invitados", "Invitados con check-in", "Pases con check-in"];
  styleHeaderRow(tableHeader);
  buildTableRows(report).forEach((table, index) => {
    const row = tablesSheet.getRow(4 + index);
    row.values = [table.name, table.guests, table.checkedGuests, table.checkedPasses];
    styleBodyRow(row, index);
  });
  setWidths(tablesSheet, [28, 14, 22, 22]);

  const attentionGuests = guests.filter(
    (guest) =>
      guest.rsvp_status === "confirmed" &&
      (guest.checked_in_passes === 0 || guest.checked_in_passes < guest.passes_confirmed),
  );
  const attentionSheet = workbook.addWorksheet("Atención", {
    views: [{ state: "frozen", ySplit: 3 }],
  });
  styleTitle(
    attentionSheet,
    "Requieren atención",
    "Confirmados sin check-in o con check-in incompleto",
    "E",
  );
  const attentionHeader = attentionSheet.getRow(3);
  attentionHeader.values = ["Invitado", "Estado", "Pases confirmados", "Pases registrados", "Pases pendientes"];
  styleHeaderRow(attentionHeader);
  attentionGuests.forEach((guest, index) => {
    const row = attentionSheet.getRow(4 + index);
    row.values = [
      guest.full_name,
      guest.checked_in_passes === 0 ? "Sin check-in" : "Parcial",
      guest.passes_confirmed,
      guest.checked_in_passes,
      Math.max(guest.passes_confirmed - guest.checked_in_passes, 0),
    ];
    styleBodyRow(row, index);
  });
  if (attentionGuests.length === 0) {
    addEmptyNote(attentionSheet, 4, 5, "Sin pendientes de check-in.");
  }
  setWidths(attentionSheet, [30, 16, 20, 20, 18]);

  return workbook;
}

export function buildReportCsv(report: ExportableReport) {
  const { event, guests, groupNames } = report;
  const slug = event.slug ?? event.id;
  const header = [
    "nombre",
    "email",
    "telefono",
    "grupo",
    "mesa",
    "pases_otorgados",
    "pases_confirmados",
    "pases_pendientes",
    "estado",
    "check_in",
    "pases_registrados",
  ];

  const lines = [
    header.map(csvValue).join(","),
    ...guests.map((guest) =>
      [
        guest.full_name,
        guest.email ?? "",
        guest.phone ?? "",
        guest.group_id ? groupNames.get(guest.group_id) ?? "" : "",
        guest.table_name ?? "",
        guest.passes_granted,
        guest.passes_confirmed,
        Math.max(guest.passes_confirmed - guest.checked_in_passes, 0),
        statusLabels[guest.rsvp_status],
        formatTimestamp(guest.checked_in_at, event.timezone),
        guest.checked_in_passes,
      ]
        .map(csvValue)
        .join(","),
    ),
  ];

  return {
    filename: `invitados-${slug}.csv`,
    mime: "text/csv;charset=utf-8",
    base64: Buffer.from(`\uFEFF${lines.join("\n")}`, "utf8").toString("base64"),
  };
}

export async function buildReportXlsxBuffer(report: ExportableReport) {
  const workbook = buildReportWorkbook(report);
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}

export async function buildReportXlsx(report: ExportableReport) {
  const buffer = await buildReportXlsxBuffer(report);
  const slug = report.event.slug ?? report.event.id;

  return {
    filename: `reporte-${slug}.xlsx`,
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    base64: buffer.toString("base64"),
  };
}
