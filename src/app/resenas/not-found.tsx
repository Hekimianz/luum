import { StoreMessage } from "@/components/storefront/store-message";

export default function UnderConstruction() {
  return (
    <StoreMessage
      label="404 · Reseñas"
      title={<>En <em>construcción</em></>}
      message="Pronto podrás leer aquí las reseñas de nuestros clientes."
    />
  );
}
