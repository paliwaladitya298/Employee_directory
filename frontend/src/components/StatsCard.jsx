const StatsCard = ({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'blue',
}) => {
  const accentStyles = {
    blue: 'text-[#2563EB] bg-blue-50',
    green: 'text-[#16A34A] bg-emerald-50',
    red: 'text-[#DC2626] bg-red-50',
    slate: 'text-[#0F172A] bg-slate-100',
  };

  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
          {label}
        </p>
        <p className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          {value ?? '—'}
        </p>
        {sublabel && (
          <p className="mt-1 text-xs text-[#64748B]">{sublabel}</p>
        )}
      </div>
      {Icon && (
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            accentStyles[accent] || accentStyles.blue
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};

export default StatsCard;
