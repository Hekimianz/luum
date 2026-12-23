"use server";

import { revalidatePath } from "next/cache";
import { getAdministrator } from "@/features/auth/administrator";
import { requireStudioPath } from "@/features/auth/studio-request";
import { adminInput, readAdminForm } from "@/features/admin/forms";
import { saveChange } from "@/features/admin/save";

export async function submitChange(form: FormData) {
  const path = await requireStudioPath();
  const access = await getAdministrator();
  if (access.status !== "authorized") return { error: "Necesitas una sesión de administración activa." };
  const parsed = adminInput.safeParse(readAdminForm(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  try {
    const result = await saveChange(access.client, parsed.data);
    if ("success" in result) {
      revalidatePath(path);
      if (["product", "variant", "collection", "photo", "removePhoto"].includes(parsed.data.kind)) {
        revalidatePath("/tienda", "layout");
      }
    }
    return result;
  } catch {
    return { error: "No pudimos verificar el cambio. Revisa tu conexión y vuelve a intentarlo." };
  }
}
