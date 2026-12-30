export default function StatusBadge({ status }) {
  const cls = "status status-" + String(status || "").split(" ")[0];
  return <span className={cls}>{status}</span>;
}
