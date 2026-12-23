import { useState, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { deliverySchema, type Delivery } from "@/features/checkout/checkout";
import { previewContact, previewDestination } from "@/features/checkout/preview";
import { formatPrice } from "@/lib/money";
import { Arrow } from "../illustrations";

export const primaryClass = "explore-link group flex min-h-14 w-full items-center justify-center gap-6 bg-forest px-6 text-sm font-semibold text-ivory motion-safe:transition-colors disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:min-w-64";
export const inputClass = "block min-h-12 w-full rounded-sm border border-forest/45 bg-white/25 px-3 text-base font-normal placeholder:text-forest/60 focus-visible:border-forest focus-visible:outline-offset-1 aria-invalid:border-[#903e28]";
export const textButton = "inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 hover:decoration-2";

type Field = keyof Delivery;
type Errors = Partial<Record<Field, string>>;

export function DeliveryForm({ delivery, onSubmit, onPostalCode }: {
  delivery?: Delivery;
  onSubmit: (data: Delivery) => void;
  onPostalCode: (value: string) => void;
}) {
  const [values, setValues] = useState<Delivery>(delivery ?? {
    email: "", phone: "", name: "", postalCode: "", neighborhood: "", street: "", interior: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const destination = previewDestination(values.postalCode);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = deliverySchema.safeParse(values);
    if (result.success) {
      onSubmit(result.data);
      return;
    }
    const next: Errors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && Object.hasOwn(values, key)) next[key as Field] ??= issue.message;
    }
    setErrors(next);
    event.currentTarget.querySelector<HTMLInputElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
  }

  function field(key: Field, label: string, autoComplete: string, type: HTMLInputTypeAttribute = "text") {
    const postal = key === "postalCode";
    const error = errors[key] ?? (postal && values.postalCode.length === 5 && !destination
      ? "Fuera de la cobertura de prueba. Usa 06700 o 53000." : null);
    return (
      <div className={key === "name" ? "sm:col-span-2" : ""}>
        <label htmlFor={key} className="mb-2 block text-sm font-medium">{label}</label>
        <input id={key} name={key} type={type} autoComplete={autoComplete}
          required={key !== "interior"} maxLength={postal ? 5 : key === "email" ? 254 : key === "interior" ? 60 : 120}
          inputMode={postal ? "numeric" : undefined}
          aria-invalid={!!error} aria-describedby={error ? `${key}-error` : undefined}
          className={inputClass} value={values[key]}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setValues({ ...values, [key]: value });
            setErrors({ ...errors, [key]: undefined });
            if (postal) onPostalCode(value);
          }} />
        {error && <p id={`${key}-error`} role="alert" className="mt-2 text-sm text-[#903e28]">{error}</p>}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 border-y border-forest/20 py-2 text-sm">
        <p>Usa datos ficticios. No habrá cargos.</p>
        <button type="button" className={textButton} onClick={() => {
          setValues(previewContact);
          setErrors({});
          onPostalCode(previewContact.postalCode);
        }}>Llenar con un ejemplo</button>
      </div>
      <fieldset>
        <legend className="mb-4 font-serif text-3xl tracking-tight">Contacto</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("email", "Correo electrónico", "email", "email")}
          {field("phone", "Teléfono", "tel", "tel")}
        </div>
      </fieldset>
      <fieldset className="mt-7">
        <legend className="mb-4 font-serif text-3xl tracking-tight">Dirección de envío</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", "Nombre completo", "shipping name")}
          {field("postalCode", "Código postal", "shipping postal-code")}
          {field("neighborhood", "Colonia", "shipping address-level3")}
          <p role="status" className="text-sm leading-relaxed sm:col-span-2">
            {destination
              ? `${destination.municipality}, ${destination.state} · Envío de prueba ${formatPrice(destination.shipping)} MXN`
              : "Prueba con 06700 en CDMX o 53000 en el Estado de México."}
          </p>
          {field("street", "Calle y número exterior", "shipping address-line1")}
          {field("interior", "Interior (opcional)", "shipping address-line2")}
        </div>
      </fieldset>
      <button className={`${primaryClass} mt-8 sm:ml-auto`}>
        Continuar al pago <span className="-rotate-90 motion-safe:transition-transform group-hover:translate-x-1"><Arrow /></span>
      </button>
    </form>
  );
}
