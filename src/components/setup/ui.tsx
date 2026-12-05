export const inputCls = 'min-w-0 border border-line bg-bg px-2.5 py-2.5';

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-3.5 border border-line bg-panel p-4">
      <h2 className="mb-3 font-display text-[22px] uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-mut">
      {label}
      {children}
    </label>
  );
}
