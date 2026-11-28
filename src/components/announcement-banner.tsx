export function AnnouncementBanner({ message }: { message: string }) {
  return (
    <div className="border-b border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2.5 text-center text-sm font-medium text-[var(--ink)]">
      {message}
    </div>
  );
}