import { useState, useRef, useEffect, type ReactNode } from "react";
import icons from "../data/icons.json";
import { bibtex, profile, type Paper } from "../model";
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      className={"icon i-" + name}
      viewBox="0 0 24 24"
      aria-hidden="true"
      strokeWidth="1.8"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
export function Mark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="mark" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.4" transform="rotate(-28 24 24)">
        <ellipse cx="24" cy="24" rx="23" ry="16.5" />
        <path
          d="M1 24c0-10 46-10 46 0s-46 10-46 0Z"
          transform="rotate(-26 24 24)"
        />
      </g>
      <circle cx="37" cy="8" r="4" fill="currentColor" />
    </svg>
  );
}
export function Social({ labels = false }: { labels?: boolean }) {
  const networks = [
    ["mail", "Email", "mailto:" + profile.email],
    ["scholar", "Google Scholar", profile.scholar],
    ["github", "GitHub", profile.github],
    ["linkedin", "LinkedIn", profile.linkedin],
  ] as const;
  return (
    <div className={"social" + (labels ? " with-labels" : "")}>
      {networks.map(([icon, label, url]) => (
        <a key={label} href={url} aria-label={label} title={label}>
          <Icon name={icon} />
          {labels && label}
        </a>
      ))}
    </div>
  );
}
export function Authors({ paper }: { paper: Paper }) {
  return (
    <>
      {paper.authors.map((name, i) => (
        <span key={name}>
          {i > 0 ? ", " : ""}
          {name === profile.name ? <strong>{name}</strong> : name}
        </span>
      ))}
    </>
  );
}
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="between">
          <h2>{title}</h2>
          <button aria-label="Close" className="square" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Copy({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (status === "Copied") {
      const id = setTimeout(() => setStatus(""), 2200);
      return () => clearTimeout(id);
    }
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy below");
      requestAnimationFrame(() => area.current?.select());
    }
  }
  return (
    <div className="copy">
      <button className="link" onClick={copy} aria-live="polite">
        <Icon name={status === "Copied" ? "check" : "copy"} />
        {status || label}
      </button>
      {status.startsWith("Select") && (
        <textarea ref={area} aria-label={label} readOnly value={value} />
      )}
    </div>
  );
}
export function Citation({ paper }: { paper: Paper }) {
  const value = bibtex(paper);
  return (
    <div className="citation">
      <pre>{value}</pre>
      <Copy label="Copy BibTeX" value={value} />
    </div>
  );
}
