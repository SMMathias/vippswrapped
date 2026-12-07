"use client";

import { nameOf } from "@/lib/status";
import { useRpc } from "./use-rpc";
import { useTrip } from "./trip-provider";

// Ryk én betaling. Forsiden og opgørelsen bruger samme kode, så beskeden er ens.
// "run", "busy" og "error" fra useRpc sendes med videre, så opgørelsens andre knapper
// (fx "Afslut og beregn") deler dem og ikke kan trykkes, mens et ryk er i gang.
export function useNudge() {
  const { trip, setNotice } = useTrip();
  const { run, busy, error } = useRpc();

  async function nudge(payment) {
    const { ok } = await run(
      `nudge-${payment.id}`,
      "nudge_payment",
      { p_payment_id: payment.id },
      "Rykket kunne ikke sendes."
    );
    if (ok) {
      // Der er intet login, så beskeden vises her i stedet for hos Oliver.
      const from = nameOf(trip, payment.from_member);
      setNotice(`${from} har fået et ryk fra dig: "Wrapped venter kun på dig 👀"`);
    }
  }

  return { nudge, run, busy, error };
}
