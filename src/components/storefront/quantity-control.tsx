export function QuantityControl({ label, quantity, onChange }: {
  label: string;
  quantity: number;
  onChange: (value: number) => void;
}) {
  return (
    <div role="group" aria-label={`Cantidad de ${label}`} className="flex items-center justify-between rounded-full border border-forest/30 bg-ivory/40">
      <button
        aria-label="Restar una pieza"
        disabled={quantity === 1}
        onClick={() => onChange(quantity - 1)}
        className="organic-control grid size-11 place-items-center enabled:hover:bg-sand/35 disabled:cursor-default disabled:text-forest/35 motion-safe:transition-colors"
      >
        <svg aria-hidden width="13" height="13" stroke="currentColor"><path d="M0 6.5h13" /></svg>
      </button>
      <span className="min-w-5 text-center text-sm tabular-nums" aria-live="polite">{quantity}</span>
      <button
        aria-label="Sumar una pieza"
        onClick={() => onChange(quantity + 1)}
        className="organic-control grid size-11 place-items-center hover:bg-sand/35 motion-safe:transition-colors"
      >
        <svg aria-hidden width="13" height="13" stroke="currentColor"><path d="M0 6.5h13M6.5 0v13" /></svg>
      </button>
    </div>
  );
}
