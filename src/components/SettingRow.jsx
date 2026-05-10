export default function SettingRow({ label, description, children }) {
  return (
    <div className="setting-row">
      <span className="setting-copy">
        <span className="setting-label">{label}</span>
        {description ? (
          <span className="setting-description">{description}</span>
        ) : null}
      </span>
      <span className="setting-control">{children}</span>
    </div>
  );
}
