"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { revalidatePath } from "next/cache";

export async function createPaymentIntent(loanId: string, amount: number) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in" };
  }

  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan || loan.userId !== session.user.id) {
    return { error: "Loan not found" };
  }

  if (loan.status !== "ACTIVE") {
    return { error: "This loan is not active" };
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe uses cents
      currency: "usd",
      metadata: {
        loanId: loan.id,
        userId: session.user.id,
      },
    });

    // Create a pending payment record
    await prisma.payment.create({
      data: {
        loanId: loan.id,
        userId: session.user.id,
        amount,
        principal: amount * 0.7, // Simplified split
        interest: amount * 0.3,
        stripePaymentIntentId: paymentIntent.id,
        status: "PENDING",
      },
    });

    return { clientSecret: paymentIntent.client_secret };
  } catch {
    return { error: "Failed to create payment. Please try again." };
  }
}

export async function recordPayment(
  loanId: string,
  amount: number,
  stripePaymentIntentId: string
) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  // Update the pending payment to completed
  const payment = await prisma.payment.findFirst({
    where: {
      stripePaymentIntentId,
      status: "PENDING",
    },
  });

  if (payment) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        paidAt: new Date(),
      },
    });
  } else {
    // Create a new completed payment record if webhook missed the pending one
    await prisma.payment.create({
      data: {
        loanId,
        userId: session.user.id,
        amount,
        principal: amount * 0.7,
        interest: amount * 0.3,
        stripePaymentIntentId,
        status: "COMPLETED",
        paidAt: new Date(),
      },
    });
  }

  // Update loan remaining balance
  await prisma.loan.update({
    where: { id: loanId },
    data: {
      remainingBalance: { decrement: amount * 0.7 }, // Only principal reduces balance
    },
  });

  revalidatePath(`/loans/${loanId}`);
  revalidatePath(`/loans/${loanId}/payments`);
  revalidatePath("/dashboard");

  return { success: true };
}
