import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { parseImportFile } from "@/lib/guests/import";

describe("parseImportFile", () => {
  it("lee CSV con la plantilla principal", async () => {
    const csv = [
      "nombre,email,telefono,grupo,pases,mesa,notas",
      "Familia Pérez,perez@example.com,+52 656 000 0000,Familia Pérez,4,Mesa 1,Nota",
      "Ana Martínez,,,Amigos,2,,Sin email",
    ].join("\n");

    const file = new File([csv], "invitados.csv", { type: "text/csv" });
    const result = await parseImportFile(file);

    expect(result.total).toBe(2);
    expect(result.errors).toEqual([]);
    expect(result.rows[0]).toMatchObject({
      full_name: "Familia Pérez",
      email: "perez@example.com",
      group_name: "Familia Pérez",
      passes_granted: 4,
      table_name: "Mesa 1",
    });
    expect(result.rows[1]?.passes_granted).toBe(2);
  });

  it("acepta alias de columnas y usa 1 pase por defecto", async () => {
    const csv = "name,email,passes\nAna,ana@example.com,\nLuis,luis@example.com,3";
    const file = new File([csv], "invitados.csv", { type: "text/csv" });
    const result = await parseImportFile(file);

    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]?.passes_granted).toBe(1);
    expect(result.rows[1]?.passes_granted).toBe(3);
  });

  it("reporta filas inválidas", async () => {
    const csv = "nombre,email,pases\n,sin-nombre@example.com,2\nBien,bien@example.com,2";
    const file = new File([csv], "invitados.csv", { type: "text/csv" });
    const result = await parseImportFile(file);

    expect(result.rows).toHaveLength(1);
    expect(result.errors.length).toBe(1);
  });

  it("lee XLSX", async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Invitados");
    sheet.addRow(["nombre", "email", "pases", "grupo"]);
    sheet.addRow(["Familia XLSX", "xlsx@example.com", 3, "Familia XLSX"]);
    const buffer = await workbook.xlsx.writeBuffer();
    const file = new File([buffer as ArrayBuffer], "invitados.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const result = await parseImportFile(file);
    expect(result.errors).toEqual([]);
    expect(result.rows[0]?.full_name).toBe("Familia XLSX");
    expect(result.rows[0]?.passes_granted).toBe(3);
  });

  it("rechaza formatos no soportados", async () => {
    const file = new File(["x"], "invitados.txt", { type: "text/plain" });
    await expect(parseImportFile(file)).rejects.toThrow("Formato no soportado");
  });
});
