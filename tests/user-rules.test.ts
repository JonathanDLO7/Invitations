import { describe, expect, it } from "vitest";
import { canChangeRole, canDeleteUser } from "@/lib/users/rules";
import { createUserSchema } from "@/lib/validation/user";

const base = {
  actorId: "actor",
  targetId: "target",
  targetRole: "cliente" as const,
  adminCount: 2,
};

describe("canChangeRole", () => {
  it("blocks changing your own role", () => {
    const result = canChangeRole({
      ...base,
      targetId: "actor",
      nextRole: "admin",
    });
    expect(result.ok).toBe(false);
  });

  it("blocks demoting the last admin", () => {
    const result = canChangeRole({
      ...base,
      targetRole: "admin",
      nextRole: "cliente",
      adminCount: 1,
    });
    expect(result.ok).toBe(false);
  });

  it("allows demoting an admin when another admin remains", () => {
    const result = canChangeRole({
      ...base,
      targetRole: "admin",
      nextRole: "staff",
      adminCount: 2,
    });
    expect(result.ok).toBe(true);
  });

  it("allows promoting a client to staff", () => {
    const result = canChangeRole({ ...base, nextRole: "staff" });
    expect(result.ok).toBe(true);
  });
});

describe("canDeleteUser", () => {
  it("blocks deleting yourself", () => {
    const result = canDeleteUser({ ...base, targetId: "actor" });
    expect(result.ok).toBe(false);
  });

  it("blocks deleting the last admin", () => {
    const result = canDeleteUser({
      ...base,
      targetRole: "admin",
      adminCount: 1,
    });
    expect(result.ok).toBe(false);
  });

  it("allows deleting a regular user", () => {
    const result = canDeleteUser(base);
    expect(result.ok).toBe(true);
  });
});

describe("createUserSchema", () => {
  it("normalizes the email to lowercase", () => {
    const parsed = createUserSchema.parse({
      email: "Cliente@Example.com",
      full_name: "Cliente",
      role: "cliente",
      password: "secreto123",
    });
    expect(parsed.email).toBe("cliente@example.com");
  });

  it("rejects short passwords", () => {
    const result = createUserSchema.safeParse({
      email: "a@b.com",
      full_name: "A",
      role: "cliente",
      password: "123",
    });
    expect(result.success).toBe(false);
  });
});
