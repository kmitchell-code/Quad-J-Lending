import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json(
      { error: "Webhook signature verification failed" },
      { status: 400 }
    );
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    const { loanId, userId } = paymentIntent.metadata;

    if (loanId && userId) {
      // Update the payment record
      await prisma.payment.updateMany({
        where: {
          stripePaymentIntentId: paymentIntent.id,
          status: "PENDING",
        },
        data: {
          status: "COMPLETED",
          paidAt: new Date(),
        },
      });

      // Update loan balance
      const amount = paymentIntent.amount / 100;
      await prisma.loan.update({
        where: { id: loanId },
        data: {
          remainingBalance: { decrement: amount * 0.7 },
        },
      });
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;

    await prisma.payment.updateMany({
      where: {
        stripePaymentIntentId: paymentIntent.id,
        status: "PENDING",
      },
      data: {
        status: "FAILED",
      },
    });
  }

  return NextResponse.json({ received: true });
}
