const levelStyles = {
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-rose-200 bg-rose-50 text-rose-800",
  info: "border-sky-200 bg-sky-50 text-sky-800"
};

const AlertBanner = ({ level = "info", message }) => {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${levelStyles[level] || levelStyles.info}`}>
      {message}
    </div>
  );
};

export default AlertBanner;

