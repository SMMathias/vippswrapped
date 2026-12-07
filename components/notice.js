"use client";

import { useEffect } from "react";
import { useTrip } from "@/app/trip-provider";
import { CheckIcon } from "./icons";
import styles from "./notice.module.css";

// Kort besked efter betal og ryk, fx "Du har betalt Mads 340 kr." (F07/F08).
// Bruges på opgørelsen og på forsiden.
export function Notice() {
  const { notice, setNotice } = useTrip();

  // Beskeden forsvinder efter 5 sek.
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice, setNotice]);

  // Altid i DOM'en, så skærmlæsere opdager, når der kommer tekst i den.
  return (
    <p className={`text-label-md ${styles.notice}`} role="status">
      {notice && <CheckIcon />} {notice}
    </p>
  );
}
