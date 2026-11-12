import ExcelJS from "exceljs";
import type { ReportCheckin, ReportGuest } from "./report";

export type ExportableReport = {
  event: {
    id: string;
    title: string;
    slug: string | null;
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

function csvValue(value: unknown) {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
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
        statusLabels[guest.rsvp_status],
        guest.checked_in_at ?? "",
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

export async function buildReportXlsx(report: ExportableReport) {
  const { event, guests, checkins, groupNames } = report;
  const slug = event.slug ?? event.id;
  const workbook = new ExcelJS.Workbook();

  const guestsSheet = workbook.addWorksheet("Invitados");
  guestsSheet.addRow([
    "Nombre",
    "Email",
    "Teléfono",
    "Grupo",
    "Mesa",
    "Pases otorgados",
    "Pases confirmados",
    "Estado",
    "Check-in",
    "Pases registrados",
  ]);
  for (const guest of guests) {
    guestsSheet.addRow([
      guest.full_name,
      guest.email ?? "",
      guest.phone ?? "",
      guest.group_id ? groupNames.get(guest.group_id) ?? "" : "",
      guest.table_name ?? "",
      guest.passes_granted,
      guest.passes_confirmed,
      statusLabels[guest.rsvp_status],
      guest.checked_in_at ?? "",
      guest.checked_in_passes,
    ]);
  }

  const guestNames = new Map(guests.map((guest) => [guest.id, guest.full_name]));
  const checkinsSheet = workbook.addWorksheet("Check-ins");
  checkinsSheet.addRow(["Invitado", "Pases", "Método", "Fecha"]);
  for (const checkin of checkins) {
    checkinsSheet.addRow([
      guestNames.get(checkin.guest_id) ?? "Invitado",
      checkin.passes,
      checkin.method === "qr" ? "QR" : "Manual",
      checkin.created_at,
    ]);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return {
    filename: `reporte-${slug}.xlsx`,
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    base64: Buffer.from(buffer as unknown as ArrayBuffer).toString("base64"),
  };
}
