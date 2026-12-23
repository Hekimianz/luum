import { StoreMessage } from "@/components/storefront/store-message";

export default function UnderConstruction() {
  return (
    <StoreMessage
      label="404 · Contacto"
      title={<>En <em>construcción</em></>}
      message="Pronto podrás contactar al estudio desde aquí."
    />
  );
}
