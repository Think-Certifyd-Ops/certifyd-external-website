import type { ReactNode } from "react";
import styles from "./tools.module.css";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && <small className="small">{hint}</small>}
    </label>
  );
}

export function Notice({ error, status }: { error?: string; status?: string }) {
  return (
    <>
      <p className={styles.error} role="alert">{error}</p>
      <p className={styles.status} role="status">{status}</p>
    </>
  );
}

export function focusResult(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: "start", behavior: "instant" });
}
