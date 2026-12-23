import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { isStudioPath } from "@/features/auth/studio-path";
import { BrandLogo } from "@/components/brand-logo";
import { Dashboard } from "@/components/admin/dashboard";
import { getAdministrator } from "@/features/auth/administrator";
import { signIn, signOut } from "./actions";
import "./studio.css";

export const metadata: Metadata = {
  title: "Administración — LUUM",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Admin({ params, searchParams }: PageProps<"/estudio/[key]">) {
  await connection();
  if (!isStudioPath(`/estudio/${(await params).key}`)) notFound();
  const access = await getAdministrator();
  const query = await searchParams;
  const { error } = query;
  if (access.status === "authorized") {
    return <Dashboard client={access.client} userId={access.user.id} email={access.user.email} displayName={access.displayName} query={query} />;
  }

  return (
    <main className="studio grid min-h-svh place-items-center px-6 py-10">
      <div className="w-full max-w-md">
        <BrandLogo className="mb-10 w-36" />
        <h1 className="mb-6 text-[clamp(2.25rem,10vw,4.2rem)]">Administración</h1>
        {access.status === "unavailable" ? (
          <p>El acceso al panel no está disponible en este momento.</p>
        ) : access.status === "anonymous" ? (
          <form action={signIn} className="border-t border-forest/25 pt-2">
            <label>
              Correo electrónico o usuario
              <input name="email" type="text" autoCapitalize="none" spellCheck={false} autoComplete="username" required />
            </label>
            <label>
              Contraseña
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            {error === "access" && <p role="alert">No pudimos iniciar sesión. Verifica tus datos e intenta de nuevo.</p>}
            <button className="studio-primary mt-6 w-full">Iniciar sesión</button>
          </form>
        ) : (
          <form action={signOut}>
            <p>Esta cuenta no tiene acceso al panel.</p>
            {error === "logout" && <p role="alert">No pudimos cerrar la sesión. Intenta de nuevo.</p>}
            <button className="studio-primary mt-6">Cerrar sesión</button>
          </form>
        )}
      </div>
    </main>
  );
}
