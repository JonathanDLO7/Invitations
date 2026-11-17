import { describe, expect, it } from "vitest";
import { parseMonogram, resolveMonogram } from "@/lib/templates/wedding-classic/monogram";

describe("parseMonogram", () => {
  it("separa iniciales con ampersand", () => {
    expect(parseMonogram("J & X")).toEqual({ kind: "pair", left: "J", right: "X" });
  });

  it("separa nombres con 'y'", () => {
    expect(parseMonogram("Jonathan y Xitlalic")).toEqual({
      kind: "pair",
      left: "Jonathan",
      right: "Xitlalic",
    });
  });

  it("separa iniciales con signo más", () => {
    expect(parseMonogram("J+X")).toEqual({ kind: "pair", left: "J", right: "X" });
  });

  it("mantiene un texto sin separador", () => {
    expect(parseMonogram("Xitlalic")).toEqual({ kind: "single", text: "Xitlalic" });
  });
});

describe("resolveMonogram", () => {
  it("respeta el monograma personalizado", () => {
    expect(
      resolveMonogram({
        firstName: "Jonathan",
        secondName: "Xitlalic",
        monogram: "J&X",
      }),
    ).toBe("J&X");
  });

  it("genera iniciales cuando no hay monograma", () => {
    expect(resolveMonogram({ firstName: "Jonathan", secondName: "Xitlalic" })).toBe(
      "J & X",
    );
  });

  it("usa una sola inicial para un festejado", () => {
    expect(resolveMonogram({ firstName: "Xitlalic" })).toBe("X");
  });
});
