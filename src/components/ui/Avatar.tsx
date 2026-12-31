export default function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] || '') + (parts.length > 1 ? parts.at(-1)?.[0] || '' : '')).toUpperCase();
  return (
    <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center rounded-full bg-linear-to-br from-[#2859a5] to-[#071a4a] font-semibold text-white ring-2 ring-white shadow-sm ${large ? 'size-16 text-xl' : 'size-9 text-xs'}`}>
      {initials || 'U'}
    </span>
  );
}
