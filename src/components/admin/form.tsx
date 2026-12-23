"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { submitChange } from "@/app/estudio/[key]/save";
import { maxPhotoBytes } from "@/features/admin/forms";

export function AdminForm({ children, label, reset, movement, confirm, className = "", secondary }: {
  children: ReactNode;
  label: string;
  reset?: boolean;
  movement?: boolean;
  confirm?: string;
  secondary?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const requestId = useRef("");
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ error: string } | { success: string }>();
  return (
    <form method="post" className={className} onChange={() => { setMessage(undefined); requestId.current = ""; }}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        const file = data.get("file");
        if (file instanceof File && file.size > maxPhotoBytes) {
          setMessage({ error: "La foto debe pesar como máximo 4 MB." });
          return;
        }
        if (movement || data.get("kind") === "order") {
          requestId.current ||= crypto.randomUUID();
          data.set("id", requestId.current);
        }
        setMessage(undefined);
        start(async () => {
          try {
            const result = await submitChange(data);
            setMessage(result);
            if ("success" in result) {
              requestId.current = "";
              if (reset) form.reset();
              if (result.product) router.push(`?seccion=productos&producto=${result.product}`);
              if (result.order) router.replace(`?seccion=pedidos&pedido=${result.order}`);
              if (result.customer) router.replace(`?seccion=clientes&cliente=${result.customer}`);
            }
          } catch {
            setMessage({ error: "No se confirmó el cambio. Revisa la conexión y vuelve a intentar." });
          }
        });
      }}>
      <fieldset disabled={pending} className="min-w-0">
        {children}
        <div className="studio-submit">
          <button className={(secondary ?? !!confirm) ? "studio-link" : "studio-primary"}>{pending ? "Guardando…" : label}</button>
          {message && ("error" in message
            ? <p role="alert">{message.error}</p>
            : <p role="status">{message.success}</p>)}
        </div>
      </fieldset>
    </form>
  );
}
