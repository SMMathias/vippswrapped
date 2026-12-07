// Rene funktioner, der læser turens tilstand. De bruges af banneret, forsiden,
// opgørelsen og Wrapped, så reglerne kun står ét sted.
// Se Wrapped-regler i vaulten (afsnit 3–5).

export function nameOf(trip, memberId) {
  return trip.members.find((m) => m.id === memberId)?.name ?? "Ukendt";
}

// Samlet beløb for alle udgifter på turen.
export function tripTotal(trip) {
  return trip.expenses.reduce((sum, e) => sum + Number(e.amount), 0);
}

// Personer, der stadig har mindst én ubetalt overførsel, i turens rækkefølge.
export function waitingFor(trip) {
  const ids = new Set(trip.payments.filter((p) => !p.paid_at).map((p) => p.from_member));
  return trip.members.filter((m) => ids.has(m.id));
}

// Man må kun rykke andre, når man ikke selv mangler at betale (Wrapped-regler 5).
export function canNudge(trip) {
  return !waitingFor(trip).some((m) => m.id === trip.me?.id);
}

// Ubetalte overførsler fra én person, den største først (fast rækkefølge).
export function unpaidFrom(trip, memberId) {
  return trip.payments
    .filter((p) => !p.paid_at && p.from_member === memberId)
    .sort((a, b) => Number(b.amount) - Number(a.amount));
}

// Ryk kan bruges igen efter 30 sek. i demoen (Wrapped-regler 5).
const NUDGE_COOLDOWN_MS = 30_000;

export function isCoolingDown(payment, now) {
  if (!payment.nudged_at) return false;
  return now - new Date(payment.nudged_at).getTime() < NUDGE_COOLDOWN_MS;
}

// Optimering 1: forsidens hovedknap viser altid dit næste skridt.
// "add"     turen er i gang           -> Tilføj udgift
// "pay"     du mangler at betale      -> Gør op · 340 kr.
// "nudge"   kun én anden mangler      -> Ryk Oliver
// "waiting" flere andre mangler       -> Se, hvem der mangler
// "wrapped" alle har betalt           -> Se Wrapped
export function nextStep(trip) {
  if (trip.status === "open") return { type: "add" };
  if (trip.status === "settled") return { type: "wrapped" };

  const sum = (payments) => payments.reduce((total, p) => total + Number(p.amount), 0);
  // Man må kun rykke, når man selv er færdig. Må man ikke, er næste skridt at betale.
  if (!canNudge(trip)) return { type: "pay", amount: sum(unpaidFrom(trip, trip.me?.id)) };

  const waiting = waitingFor(trip);
  if (waiting.length !== 1) return { type: "waiting" };
  const payments = unpaidFrom(trip, waiting[0].id);
  return { type: "nudge", name: waiting[0].name, payments, amount: sum(payments) };
}

// "Oliver", "Laura og Oliver", "dig, Laura og Oliver"
export function joinNames(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} og ${names.at(-1)}`;
}

// Bannerets fire tilstande (Wrapped-regler 4). Test runde 2: teksten siger nu
// i én sætning, hvem der mangler at betale, og hvad det betyder for Wrapped.
export function bannerState(trip) {
  if (trip.status === "settled") {
    return { locked: false, text: "Turens Wrapped er klar", href: "/wrapped", cta: "Se Wrapped" };
  }
  if (trip.status === "settling") {
    return {
      locked: true,
      text: `Wrapped åbner, når ${waitingNames(trip)} har betalt`,
      href: "/status",
      cta: "Se opgørelse",
    };
  }
  return { locked: true, text: "Wrapped åbner, når alle har betalt", href: null, cta: null };
}

// Til "… når X har betalt": "du", "Laura og Oliver", "du, Laura og Oliver".
// Du står først, så man ser sig selv. "alle", hvis listen er tom.
export function waitingNames(trip) {
  const waiting = waitingFor(trip);
  const me = waiting.filter((m) => m.id === trip.me?.id).map(() => "du");
  const others = waiting.filter((m) => m.id !== trip.me?.id).map((m) => m.name);
  return joinNames([...me, ...others]) || "alle";
}

// Overskriften over ens eget beløb (turen og opgørelsen). Test runde 2 (TP3): overskriften
// siger, om beløbet er en saldo (turen er i gang) eller det, du skal betale (efter opgørelsen).
// Fortegnet står i ord, ikke kun i farve.
export function owedHeading(status, outstanding) {
  if (outstanding === 0) return status === "open" ? "Du er i nul lige nu" : "Du er gjort op";
  if (status === "open") return outstanding < 0 ? "Du skylder lige nu" : "Du får lige nu";
  return outstanding < 0 ? "Du skal betale" : "Du får";
}
