"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateMonthlyPayment } from "@/lib/utils";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function getAllApplications() {
  await requireAdmin();
  return prisma.loanApplication.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getApplicationById(id: string) {
  await requireAdmin();
  return prisma.loanApplication.findUnique({
    where: { id },
    include: { user: true, documents: true },
  });
}

export async function updateApplicationStatus(
  id: string,
  status: string,
  adminNotes: string
) {
  await requireAdmin();

  await prisma.loanApplication.update({
    where: { id },
    data: {
      status,
      adminNotes,
      reviewedAt: new Date(),
    },
  });

  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${id}`);
  return { success: true };
}

export async function createLoanFromApplication(
  applicationId: string,
  interestRate: number,
  termMonths: number
) {
  const session = await requireAdmin();
  if (!session) throw new Error("Unauthorized");

  const application = await prisma.loanApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application || application.status !== "APPROVED") {
    return { error: "Application must be approved first" };
  }

  const monthlyPayment = calculateMonthlyPayment(
    application.loanAmount,
    interestRate,
    termMonths
  );

  const startDate = new Date();
  const maturityDate = new Date();
  maturityDate.setMonth(maturityDate.getMonth() + termMonths);

  const loan = await prisma.loan.create({
    data: {
      applicationId,
      userId: application.userId,
      principalAmount: application.loanAmount,
      interestRate,
      termMonths,
      monthlyPayment,
      startDate,
      maturityDate,
      status: "ACTIVE",
      remainingBalance: application.loanAmount,
    },
  });

  // Update application status to FUNDED
  await prisma.loanApplication.update({
    where: { id: applicationId },
    data: { status: "FUNDED" },
  });

  // Generate payment schedule as pending payments
  for (let i = 1; i <= termMonths; i++) {
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);

    const monthlyInterest =
      (application.loanAmount * interestRate) / 12;
    const monthlyPrincipal = monthlyPayment - monthlyInterest;

    await prisma.payment.create({
      data: {
        loanId: loan.id,
        userId: application.userId,
        amount: monthlyPayment,
        principal: monthlyPrincipal,
        interest: monthlyInterest,
        status: "PENDING",
        dueDate,
      },
    });
  }

  revalidatePath("/admin/applications");
  revalidatePath("/admin/loans");

  return { success: true, loanId: loan.id };
}

export async function getAllLoans() {
  await requireAdmin();
  return prisma.loan.findMany({
    include: { user: true, application: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAllBorrowers() {
  await requireAdmin();
  return prisma.user.findMany({
    where: { role: "BORROWER" },
    include: {
      profile: true,
      applications: true,
      loans: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBorrowerById(id: string) {
  await requireAdmin();
  return prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      applications: { orderBy: { createdAt: "desc" } },
      loans: {
        include: { payments: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getAdminStats() {
  await requireAdmin();

  const [totalApplications, pendingApplications, activeLoans, totalBorrowers] =
    await Promise.all([
      prisma.loanApplication.count(),
      prisma.loanApplication.count({
        where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      }),
      prisma.loan.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({ where: { role: "BORROWER" } }),
    ]);

  const loans = await prisma.loan.findMany({ where: { status: "ACTIVE" } });
  const totalPortfolioValue = loans.reduce(
    (sum, l) => sum + l.remainingBalance,
    0
  );

  return {
    totalApplications,
    pendingApplications,
    activeLoans,
    totalBorrowers,
    totalPortfolioValue,
  };
}
