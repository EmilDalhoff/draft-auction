type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline' | 'red' };

export function Button({ variant = 'outline', className = '', ...rest }: Props) {
  const base =
    'border px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-[.08em] disabled:opacity-35';
  const look =
    variant === 'red'
      ? 'border-red bg-red text-white'
      : 'border-white hover:bg-white hover:text-black';
  return <button className={`${base} ${look} ${className}`} {...rest} />;
}
