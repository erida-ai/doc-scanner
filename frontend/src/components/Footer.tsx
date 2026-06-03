import { useEffect, useState } from "react";

export function Footer() {
  const [model, setModel] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then(r => r.json())
      .then(d => setModel(d.model))
      .catch(() => {});
  }, []);

  if (!model) return null;

  return (
    <footer className="border-t border-brand-border px-6 py-2 flex justify-end">
      <span className="text-xs text-gray-600">AI модел: {model}</span>
    </footer>
  );
}
