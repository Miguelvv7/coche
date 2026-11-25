import { statusLabel, type Status } from "@/lib/vehicles/types";

const tone: Record<Status, string> = {
  disponible: "bg-ink/80 text-paper border-white/20",
  reservado: "bg-paper text-ink border-paper",
  vendido: "bg-red text-white border-red",
  proximamente: "bg-ink/80 text-metal border-white/20",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: Status;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-medium text-[0.8125rem] backdrop-blur ${tone[status]} ${className}`}
    >
      {status === "disponible" && (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-red" />
      )}
      {statusLabel[status]}
    </span>
  );
}
