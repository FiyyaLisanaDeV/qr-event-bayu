type StatusMessageProps = {
  tone?: "info" | "success" | "warning" | "error";
  children: React.ReactNode;
};

const toneClasses = {
  info: "bg-cyan-50 text-cyan-800 border-cyan-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  error: "bg-red-50 text-red-700 border-red-200",
};

export function StatusMessage({ tone = "info", children }: StatusMessageProps) {
  return (
    <p className={`rounded-md border px-3 py-2 text-sm ${toneClasses[tone]}`}>
      {children}
    </p>
  );
}
