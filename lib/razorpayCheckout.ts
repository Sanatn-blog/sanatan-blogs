const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

export interface Donation {
  /** In rupees. */
  amount: number;
  name: string;
  email: string;
}

/** The money may have been taken, so the donor must not simply try again. */
export class UnconfirmedPayment extends Error {
  constructor(readonly paymentId: string) {
    super("Payment not confirmed");
  }
}

let script: Promise<void> | undefined;

function loadScript() {
  script ??= new Promise<void>((resolve, reject) => {
    const element = document.createElement("script");
    element.src = SCRIPT;
    element.onload = () => resolve();
    element.onerror = () => {
      element.remove();
      script = undefined;
      reject(
        new Error(
          "The payment window could not load. Check your connection and try again.",
        ),
      );
    };
    document.head.append(element);
  });
  return script;
}

async function post(url: string, body: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

/**
 * Takes a donation in Razorpay's own window. Gives the payment id, or null if
 * the donor closed the window without paying.
 */
export async function payDonation({
  amount,
  name,
  email,
}: Donation): Promise<string | null> {
  await loadScript();
  const order = await post("/api/payment/create-order", {
    amount,
    name,
    email,
    notes: { source: "donate_page" },
  }).catch((error) => {
    console.error("Donation order error:", error);
    throw new Error("The payment could not be started. Please try again.");
  });

  // A failed attempt is not the end: the window lets the donor try again.
  const payment = await new Promise<RazorpayResponse | null>((resolve) => {
    new window.Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "Sanatan Blogs",
      description: "Donation",
      prefill: { name, email },
      theme: { color: "#c2410c" },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    }).open();
  });
  if (!payment) return null;

  try {
    await post("/api/payment/verify", payment);
  } catch (error) {
    console.error("Donation verify error:", error);
    throw new UnconfirmedPayment(payment.razorpay_payment_id);
  }
  return payment.razorpay_payment_id;
}
