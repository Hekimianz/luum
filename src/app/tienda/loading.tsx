import { HomeHeader } from "@/components/storefront/home-header";
import { Sprig } from "@/components/storefront/illustrations";

export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col">
      <HomeHeader />
      <main className="grid flex-1 place-items-center">
        <p role="status" className="flex items-center gap-3 font-serif text-3xl">
          <Sprig /> Cargando macetas…
        </p>
      </main>
    </div>
  );
}
