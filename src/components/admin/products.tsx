import Link from "next/link";
import Image from "next/image";
import type { Tables } from "@/types/database";
import { formatPrice } from "@/lib/money";
import { colorName } from "@/features/admin/studio";
import type { Product, Studio } from "@/features/admin/load-studio";
import { AdminForm } from "./form";
import { EmptyProducts, ProductList, TonePicker } from "./shared";

function CollectionForm({ item }: { item?: Tables<"collections"> }) {
  return (
    <AdminForm label={item ? "Guardar cambios" : "Crear colección"} reset={!item}>
      <input type="hidden" name="kind" value="collection" />
      {item && <input type="hidden" name="id" value={item.id} />}
      <label>Nombre de la colección<input name="name" required maxLength={100} defaultValue={item?.name} /></label>
      <label><input name="published" type="checkbox" defaultChecked={item?.published} /> Publicada</label>
    </AdminForm>
  );
}

export function Collections({ studio }: { studio: Studio }) {
  return (
    <>
      <div className="studio-heading"><h1>Colecciones</h1><Link className="studio-link" href="?seccion=productos">Ver productos ↗</Link></div>
      <div className="studio-columns">
        <section>
          <div className="studio-subhead"><h2>En catálogo</h2><span>{studio.collections.length}</span></div>
          {!studio.collections.length && <p className="py-4">Aún no hay colecciones.</p>}
          {studio.collections.map((item) => (
            <details key={item.id}>
              <summary>{item.name} <span>{studio.products.filter((p) => p.collection_id === item.id).length} productos · {item.published ? "Publicada" : "Borrador"}</span></summary>
              <CollectionForm item={item} />
            </details>
          ))}
        </section>
        <section className="studio-paper">
          <h2>Nueva colección</h2>
          <p className="studio-hint">Al ocultar una colección, sus productos dejan de aparecer en la tienda.</p>
          <CollectionForm />
        </section>
      </div>
    </>
  );
}

function ProductForm({ studio, item }: { studio: Studio; item?: Product }) {
  return (
    <AdminForm label={item ? "Guardar producto" : "Crear producto"}>
      <input type="hidden" name="kind" value="product" />
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="studio-fields">
        <label>Nombre del diseño<input name="name" required maxLength={120} defaultValue={item?.name} /></label>
        <label>Colección
          <select name="collection_id" required defaultValue={item?.collection_id ?? ""}>
            <option value="" disabled>Elige una colección</option>
            {studio.collections.map((collection) => <option value={collection.id} key={collection.id}>{collection.name}</option>)}
          </select>
        </label>
      </div>
      <label>Descripción<textarea name="description" required maxLength={2400} rows={4} defaultValue={item?.description} /></label>
      <label><input type="checkbox" name="published" defaultChecked={item?.published} /> Publicar producto</label>
      <p className="studio-note">Para aparecer en la tienda se necesita una colección publicada y al menos una variante disponible con foto de su tono.</p>
    </AdminForm>
  );
}

function VariantForm({ item, variant }: { item: Product; variant?: Product["product_variants"][number] }) {
  return (
    <AdminForm reset={!variant} label={variant ? "Guardar variante" : "Agregar variante"}>
      <input type="hidden" name="kind" value="variant" />
      <input type="hidden" name="product" value={item.id} />
      {variant && <input type="hidden" name="id" value={variant.id} />}
      <div className="studio-fields">
        <TonePicker selected={variant?.color_id} />
        <label>Tamaño<input name="size" required maxLength={60} defaultValue={variant?.size_label} /></label>
        <label>Precio en MXN<input name="price" required inputMode="decimal" placeholder="0.00"
          defaultValue={variant ? (variant.price_centavos / 100).toFixed(2) : ""} /></label>
        <label>Medidas con unidades<input name="dimensions" maxLength={100} defaultValue={variant?.dimensions ?? ""} /></label>
        <label>Fabricación (días)<input name="days" type="number" min={1} defaultValue={variant?.manufacturing_days ?? ""} /></label>
        <label>Impresión (minutos)<input name="minutes" type="number" min={1} defaultValue={variant?.variant_production?.print_minutes ?? ""} /></label>
        <label>Filamento (g)<input name="grams" type="number" min={1} defaultValue={variant?.variant_production?.filament_grams ?? ""} /></label>
      </div>
      <label><input type="checkbox" name="available" defaultChecked={variant?.available} /> Disponible bajo pedido</label>
    </AdminForm>
  );
}

function Variants({ item }: { item: Product }) {
  return (
    <section>
      <div className="studio-subhead"><h2>Variantes</h2><span>{item.product_variants.length}</span></div>
      {item.product_variants.map((variant) => (
        <details key={variant.id}>
          <summary>
            {colorName(variant.color_id)} · {variant.size_label}
            <span>{formatPrice(variant.price_centavos)} · {!variant.available ? "Oculta" :
              item.product_images.some((photo) => photo.color_id === variant.color_id) ? "Disponible" : "Sin foto"}</span>
          </summary>
          <VariantForm item={item} variant={variant} />
        </details>
      ))}
      <details open={!item.product_variants.length}>
        <summary>Nueva variante</summary>
        <p className="studio-hint">Completa tono, tamaño y precio. Agrega las medidas y los tiempos cuando estén verificados. Los gramos y minutos de impresión son internos.</p>
        <VariantForm item={item} />
      </details>
    </section>
  );
}

function Photos({ item }: { item: Product }) {
  return (
    <section>
      <div className="studio-subhead"><h2>Fotografías</h2><span>{item.product_images.length}</span></div>
      {item.product_images.map((photo) => (
        <div key={photo.object_path} className="flex flex-wrap items-center gap-x-4 border-b border-forest/20 py-3">
          <Image src={photo.url} alt={photo.alt} unoptimized width={80} height={80} className="size-20 bg-sand/30 object-contain" />
          <div className="min-w-28 flex-1">
            <p>{colorName(photo.color_id)} · Posición {photo.position}</p><p className="studio-note">{photo.alt}</p>
          </div>
          <AdminForm label="Retirar" confirm="¿Retirar esta foto de la galería y eliminar su archivo público?">
            <input type="hidden" name="kind" value="removePhoto" />
            <input type="hidden" name="product" value={item.id} />
            <input type="hidden" name="color" value={photo.color_id} />
            <input type="hidden" name="position" value={photo.position} />
            <input type="hidden" name="path" value={photo.object_path} />
          </AdminForm>
        </div>
      ))}
      <details open={!item.product_images.length}>
        <summary>Nueva fotografía</summary>
        <p className="studio-hint">La posición más baja es la portada del tono. Usa una foto aprobada sin planta. El archivo será público incluso en borrador.</p>
        <AdminForm label="Subir foto" reset>
          <input type="hidden" name="kind" value="photo" />
          <input type="hidden" name="product" value={item.id} />
          <div className="studio-fields">
            <TonePicker />
            <label>Posición<input type="number" min={0} required name="position" defaultValue="0" /></label>
          </div>
          <label>Fotografía · hasta 4 MB<input type="file" name="file" required accept="image/jpeg,image/webp,image/avif,image/png" /></label>
          <label>Texto alternativo<input name="alt" required maxLength={240} /></label>
          <label><input type="checkbox" name="approved" required /> Foto aprobada para uso público</label>
        </AdminForm>
      </details>
    </section>
  );
}

export function Products({ studio, selected }: { studio: Studio; selected?: string | string[] }) {
  if (!selected) return (
    <>
      <div className="studio-heading">
        <h1>Productos</h1>
        {!!studio.products.length && <Link className="studio-primary" href="?seccion=productos&producto=nuevo">Nuevo producto ＋</Link>}
      </div>
      {studio.products.length ? <ProductList products={studio.products} /> : <EmptyProducts collections={studio.collections} />}
    </>
  );
  const item = studio.products.find(({ id }) => id === selected);
  return (
    <div key={item?.id ?? "new"}>
      <Link className="studio-link" href="?seccion=productos">← Todos los productos</Link>
      <div className="studio-heading">
        <h1>{item?.name ?? (selected === "nuevo" ? "Nuevo producto" : "Producto no encontrado")}</h1>
        {item && (item.status === "En tienda" ?
          <Link className="studio-link" href={`/tienda/${item.id}`}>Ver en tienda ↗</Link> : <span>{item.status}</span>)}
      </div>
      {studio.collections.length === 0 ? <EmptyProducts collections={[]} /> :
        (item || selected === "nuevo") && (
          <div className="studio-columns">
            <section className="studio-paper"><h2>Datos del diseño</h2><ProductForm studio={studio} item={item} /></section>
            {item ? <div className="grid min-w-0 gap-9"><Variants item={item} /><Photos item={item} /></div>
              : <p>Al guardar el diseño podrás agregar variantes y fotografías por tono.</p>}
          </div>
        )}
    </div>
  );
}
