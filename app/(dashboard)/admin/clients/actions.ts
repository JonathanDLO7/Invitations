"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import { formToObject, toFieldErrors, type ActionState } from "@/lib/validation/common";
import { clientFormSchema } from "@/lib/validation/client";

export async function createClientAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireStaff();

  const parsed = clientFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;
  const { data, error } = await supabase
    .from("clients")
    .insert({
      name: values.name,
      email: values.email ?? null,
      phone: values.phone ?? null,
      company: values.company ?? null,
      notes: values.notes ?? null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, message: `No se pudo crear el cliente: ${error.message}` };
  }

  revalidatePath("/admin/clients");
  redirect(`/admin/clients/${data.id}`);
}

export async function updateClientAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const idResult = z.string().uuid().safeParse(formData.get("id"));
  if (!idResult.success) {
    return { ok: false, message: "Cliente inválido." };
  }

  const parsed = clientFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;
  const { error } = await supabase
    .from("clients")
    .update({
      name: values.name,
      email: values.email ?? null,
      phone: values.phone ?? null,
      company: values.company ?? null,
      notes: values.notes ?? null,
    })
    .eq("id", idResult.data);

  if (error) {
    return { ok: false, message: `No se pudo actualizar el cliente: ${error.message}` };
  }

  revalidatePath("/admin/clients");
  revalidatePath(`/admin/clients/${idResult.data}`);
  redirect(`/admin/clients/${idResult.data}`);
}

export async function deleteClientAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const idResult = z.string().uuid().safeParse(formData.get("id"));
  if (!idResult.success) {
    return { ok: false, message: "Cliente inválido." };
  }

  const { error } = await supabase.from("clients").delete().eq("id", idResult.data);

  if (error) {
    return { ok: false, message: `No se pudo eliminar el cliente: ${error.message}` };
  }

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}
