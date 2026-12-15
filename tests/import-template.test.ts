import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import {
  buildImportTemplateBuffer,
  importTemplateColumns,
} from "@/lib/guests/import-template";

async function loadWorkbook(reference?: Parameters<typeof buildImportTemplateBuffer>[0]) {
  const buffer = await buildImportTemplateBuffer(reference);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(
    buffer as unknown as Parameters<typeof workbook.xlsx.load>[0],
  );
  return workbook;
}

describe("buildImportTemplateBuffer", () => {
  it("crea la hoja de invitados con encabezados y ejemplos", async () => {
    const workbook = await loadWorkbook();
    const sheet = workbook.getWorksheet("Invitados");

    expect(sheet).toBeTruthy();
    const headers = sheet!.getRow(1).values as string[];
    for (const column of importTemplateColumns) {
      expect(headers).toContain(column.header);
    }
    expect(sheet!.rowCount).toBeGreaterThan(1);
  });

  it("incluye la hoja de instrucciones", async () => {
    const workbook = await loadWorkbook();
    expect(workbook.getWorksheet("Instrucciones")).toBeTruthy();
  });

  it("agrega hojas de referencia cuando se pasan grupos y mesas", async () => {
    const workbook = await loadWorkbook({
      eventTitle: "XV Demo",
      groups: ["Familia Pérez", "Amigas"],
      tables: ["Mesa 1", "Mesa 3"],
    });

    expect(workbook.getWorksheet("Grupos")?.rowCount).toBe(3);
    expect(workbook.getWorksheet("Mesas")?.rowCount).toBe(3);
  });

  it("omite las hojas de referencia sin datos", async () => {
    const workbook = await loadWorkbook();
    expect(workbook.getWorksheet("Grupos")).toBeUndefined();
    expect(workbook.getWorksheet("Mesas")).toBeUndefined();
  });
});
