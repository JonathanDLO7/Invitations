import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import {
  buildReportCsv,
  buildReportXlsx,
  type ExportableReport,
} from "@/lib/checkin/report-export";

const report: ExportableReport = {
  event: { id: "evt_1", title: "Boda QA", slug: "boda-qa" },
  groupNames: new Map([["grp_1", "Familia QA"]]),
  guests: [
    {
      id: "gst_1",
      full_name: "Ana QA",
      email: "ana@example.com",
      phone: "+52 656 000 0000",
      group_id: "grp_1",
      table_name: "Mesa 1",
      passes_granted: 4,
      passes_confirmed: 2,
      rsvp_status: "confirmed",
      checked_in_at: "2027-10-02T23:10:00.000Z",
      checked_in_passes: 2,
    },
  ],
  checkins: [
    {
      id: "chk_1",
      guest_id: "gst_1",
      passes: 2,
      method: "qr",
      created_at: "2027-10-02T23:10:00.000Z",
    },
  ],
};

describe("report export", () => {
  it("genera CSV con invitados y check-in", () => {
    const file = buildReportCsv(report);
    expect(file.filename).toBe("invitados-boda-qa.csv");
    const decoded = Buffer.from(file.base64, "base64").toString("utf8");
    expect(decoded).toContain("Ana QA");
    expect(decoded).toContain("Familia QA");
    expect(decoded).toContain("Confirmado");
  });

  it("genera XLSX válido con hojas de resumen, invitados y check-ins", async () => {
    const file = await buildReportXlsx(report);
    expect(file.filename).toBe("reporte-boda-qa.xlsx");
    const buffer = Buffer.from(file.base64, "base64");
    expect(buffer.subarray(0, 2).toString()).toBe("PK");

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual([
      "Resumen",
      "Invitados",
      "Check-ins",
      "Por grupo",
      "Por mesa",
      "Atención",
    ]);
  });
});
