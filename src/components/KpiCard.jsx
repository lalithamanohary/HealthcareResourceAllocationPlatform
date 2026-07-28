const KpiCard = ({ title, value, subtitle, accent = "bg-hospital-500" }) => {
  return (
    <article className="panel p-4">
      <div className={`mb-3 h-1.5 w-12 rounded-full ${accent}`} />
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </article>
  );
};

export default KpiCard;

