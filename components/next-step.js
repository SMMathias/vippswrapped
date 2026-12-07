"use client";

import Link from "next/link";
import { useNow } from "@/app/use-now";
import { useNudge } from "@/app/use-nudge";
import { formatKr } from "@/lib/format";
import { isCoolingDown, nextStep } from "@/lib/status";
import { CheckIcon } from "./icons";
import { Notice } from "./notice";
import styles from "./next-step.module.css";

// Optimering 1: forsidens hovedknap følger din tilstand, så den altid viser
// dit næste skridt. Reglerne står i nextStep() i lib/status.js.
export function NextStep({ trip }) {
  const { nudge, busy, error } = useNudge();
  const now = useNow();
  const step = nextStep(trip);

  // Personen kan have flere ubetalte overførsler. Ét tryk er ét ryk (på den største),
  // så Wrapped ikke tæller "rykket 2 gange" efter ét tryk.
  const cooling = step.type === "nudge" && step.payments.some((p) => isCoolingDown(p, now));

  return (
    <div className={styles.actions}>
      {/* Lige over knappen, så man ser beskeden, uanset hvor langt man har scrollet. */}
      <Notice />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {step.type === "add" && (
        <Link href="/tilfoej" className="btn btn-primary">
          <span className={styles.plus} aria-hidden="true">
            +
          </span>
          Tilføj udgift
        </Link>
      )}

      {step.type === "pay" && (
        <Link href="/status" className="btn btn-primary">
          Gør op · {formatKr(step.amount)}
        </Link>
      )}

      {step.type === "nudge" && (
        <button
          type="button"
          className={`btn btn-primary ${cooling ? styles.nudged : ""}`}
          disabled={busy !== null || cooling}
          onClick={() => nudge(step.payments[0])}
        >
          {cooling && <CheckIcon />}
          {/* Teksten ligger i ét <span>, fordi .btn er flex og ellers lægger gap ind i den. */}
          <span>
            {cooling ? "Rykket" : `Ryk ${step.name}`}
            <span className="visually-hidden">
              {cooling ? ` ${step.name}` : ""} for {formatKr(step.amount)}
            </span>
          </span>
        </button>
      )}

      {step.type === "waiting" && (
        <Link href="/status#betalinger" className="btn btn-primary">
          Se, hvem der mangler
        </Link>
      )}

      {step.type === "wrapped" && (
        <Link href="/wrapped" className="btn btn-primary">
          Se Wrapped
        </Link>
      )}
    </div>
  );
}
