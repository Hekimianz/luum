import type { Metadata } from "next";
import { connection } from "next/server";
import { BrandLogo } from "@/components/brand-logo";
import { getAdministrator } from "@/features/auth/administrator";
import { signIn, signOut } from "./actions";

export const metadata: Metadata = {
  title: "Administración — LUUM",
  robots: { index: false, follow: false },
};

const buttonClass = "mt-6 min-h-12 bg-forest px-6 text-ivory";
const inputClass = "mt-2 block min-h-12 w-full border border-forest/60 px-3";

export default async function Admin({ searchParams }: PageProps<"/admin">) {
  await connection();
  const access = await getAdministrator();
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 px-6 py-10">
      <BrandLogo className="w-32" />
      <h1 className="font-serif text-[clamp(2.25rem,12vw,3rem)]">Administración</h1>
      {access.status === "unavailable" ? (
        <p>El acceso al panel no está disponible en este momento.</p>
      ) : access.status === "anonymous" ? (
        <form action={signIn} className="grid gap-5">
          <label>
            Correo electrónico
            <input className={inputClass} name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Contraseña
            <input className={inputClass} name="password" type="password" autoComplete="current-password" required />
          </label>
          {error === "access" && <p role="alert">No pudimos iniciar sesión. Verifica tus datos e intenta de nuevo.</p>}
          <button className={buttonClass}>Iniciar sesión</button>
        </form>
      ) : (
        <form action={signOut}>
          {access.status === "authorized" ? (
            <p>Sesión de administración activa para {access.user.email}.</p>
          ) : (
            <p>Esta cuenta no tiene acceso al panel.</p>
          )}
          {error === "logout" && <p role="alert">No pudimos cerrar la sesión. Intenta de nuevo.</p>}
          <button className={buttonClass}>Cerrar sesión</button>
        </form>
      )}
    </main>
  );
}
