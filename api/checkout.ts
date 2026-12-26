import type { VercelRequest, VercelResponse } from "@vercel/node";
import Stripe from "stripe";

/** Keep in sync with SUPPORT_LIMITS in src/lib/checkout.ts. */
const MIN_AMOUNT_CENTS = 500;
const MAX_AMOUNT_CENTS = 50_000;
const MAX_MESSAGE_LENGTH = 140;
const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{1,200}$/;

/**
 * Worded as a tip for published work: Stripe only allows donations for
 * charitable causes, and not in Brazil.
 */
const PRODUCT = {
  pt: {
    name: "Um café para o Pedro Henrique",
    description: "Gorjeta pelos projetos publicados em pedrohenriquebs.com.br",
  },
  en: {
    name: "A coffee for Pedro Henrique",
    description: "A tip for the projects published on pedrohenriquebs.com.br",
  },
} as const;

function cleanMessage(message: unknown): string {
  if (typeof message !== "string") return "";
  return message.replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE_LENGTH);
}

/** The Host header, not Origin: another site must not choose where we redirect. */
function siteUrl(req: VercelRequest): string {
  const host = req.headers.host ?? "";
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}

async function createSession(
  stripe: Stripe,
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const { amount, message, lang } = (req.body ?? {}) as Record<string, unknown>;

  if (
    typeof amount !== "number" ||
    !Number.isInteger(amount) ||
    amount < MIN_AMOUNT_CENTS ||
    amount > MAX_AMOUNT_CENTS
  ) {
    res.status(400).json({
      error: `amount must be an integer between ${MIN_AMOUNT_CENTS} and ${MAX_AMOUNT_CENTS} cents`,
    });
    return;
  }

  const site = siteUrl(req);
  const language = lang === "en" ? "en" : "pt";
  const note = cleanMessage(message);

  // Card and PIX come from the payment methods enabled in the Stripe Dashboard.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    submit_type: "pay",
    locale: language === "en" ? "en" : "pt-BR",
    // A boleto costs more than most of the amounts offered here.
    excluded_payment_method_types: ["boleto"],
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "brl",
          unit_amount: amount,
          product_data: PRODUCT[language],
        },
      },
    ],
    // Shows up on the payment page of the Dashboard.
    payment_intent_data: note ? { metadata: { message: note } } : undefined,
    success_url: `${site}/?checkout={CHECKOUT_SESSION_ID}#apoie`,
    cancel_url: `${site}/?checkout=canceled#apoie`,
  });

  res.status(201).json({ url: session.url });
}

async function readSession(
  stripe: Stripe,
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  const id = req.query.id;
  if (typeof id !== "string" || !SESSION_ID.test(id)) {
    res.status(400).json({ error: "id must be a checkout session id" });
    return;
  }

  const session = await stripe.checkout.sessions.retrieve(id);
  // Nothing about the payer leaves the server.
  res.status(200).json({
    paid: session.payment_status === "paid",
    amount: session.amount_total,
  });
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  res.setHeader("Cache-Control", "no-store");

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    res.status(503).json({ error: "Payments are not configured" });
    return;
  }

  try {
    const stripe = new Stripe(secretKey);
    if (req.method === "POST") {
      await createSession(stripe, req, res);
    } else if (req.method === "GET") {
      await readSession(stripe, req, res);
    } else {
      res.setHeader("Allow", "GET, POST");
      res.status(405).json({ error: "Method not allowed" });
    }
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      console.error("[checkout] Stripe error:", error.type, error.message);
      const notFound = error.code === "resource_missing";
      res
        .status(notFound ? 404 : 502)
        .json({ error: notFound ? "Unknown session" : "Stripe request failed" });
      return;
    }
    console.error("[checkout] unexpected error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
