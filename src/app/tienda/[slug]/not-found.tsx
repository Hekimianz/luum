import { StoreMessage } from "@/components/storefront/store-message";

export default function ProductNotFound() {
  return (
    <StoreMessage
      label="404 · Tienda"
      title={<>Maceta <em>no disponible</em></>}
      message="Explora los diseños disponibles en la tienda."
    />
  );
}
