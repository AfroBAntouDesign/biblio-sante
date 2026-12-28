// src/lib/payments.js
// Couche d'abstraction : simulée en dev, prête pour Campay en prod.

const isDev = process.env.NODE_ENV === "development" || !process.env.CAMPAY_TOKEN;

/**
 * Lancer un paiement Mobile Money.
 * En dev : simule un succès immédiat.
 * En prod : appelle Campay.
 */
export async function initiatePayment({ amount, currency = "XAF", phone, provider, description, externalRef }) {
  if (isDev) {
    // Simulation : succès immédiat
    console.log("💳 [SIMULATED] Paiement initié :", { amount, phone, provider, externalRef });
    return {
      success: true,
      simulated: true,
      transactionRef: `SIM-${Date.now()}`,
      status: "SUCCESS",
    };
  }

  // Production : Campay
  const res = await fetch("https://demo.campay.net/api/collect/", {
    method: "POST",
    headers: {
      Authorization: `Token ${process.env.CAMPAY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(amount),
      currency,
      from: phone,
      description,
      external_reference: externalRef,
    }),
  });

  const data = await res.json();

  return {
    success: res.ok,
    simulated: false,
    transactionRef: data.reference,
    status: data.status === "SUCCESSFUL" ? "SUCCESS" : "PENDING",
    raw: data,
  };
}

/**
 * Vérifier une transaction.
 */
export async function verifyPayment(transactionRef) {
  if (isDev) {
    return { status: "SUCCESS" };
  }
  const res = await fetch(`https://demo.campay.net/api/transaction/${transactionRef}/`, {
    headers: { Authorization: `Token ${process.env.CAMPAY_TOKEN}` },
  });
  const data = await res.json();
  return { status: data.status === "SUCCESSFUL" ? "SUCCESS" : data.status };
}