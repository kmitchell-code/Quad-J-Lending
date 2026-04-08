"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getMyLoans() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.loan.findMany({
    where: { userId: session.user.id },
    include: { application: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getLoanById(loanId: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      application: true,
      payments: { orderBy: { createdAt: "desc" } },
      documents: true,
    },
  });

  // Borrowers can only see their own loans; admins can see all
  if (
    loan &&
    session.user.role !== "ADMIN" &&
    loan.userId !== session.user.id
  ) {
    return null;
  }

  return loan;
}

export async function getLoanPayments(loanId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) return [];
  if (session.user.role !== "ADMIN" && loan.userId !== session.user.id)
    return [];

  return prisma.payment.findMany({
    where: { loanId },
    orderBy: { createdAt: "desc" },
  });
}
