import { bgImage } from '../lib/format';

interface Props { name: string; src?: string; className?: string }

export function Avatar({ name, src, className = '' }: Props) {
  return (
    <div
      className={`grid place-items-center rounded-full bg-[#333] bg-cover bg-center font-display ${className}`}
      style={bgImage(src)}
    >
      {src ? null : (name[0] ?? '?').toUpperCase()}
    </div>
  );
}
