export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-12 text-sm text-muted">
      {message}
    </div>
  );
}
