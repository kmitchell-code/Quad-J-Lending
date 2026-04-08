"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fullApplicationSchema } from "@/lib/validations/application";
import { revalidatePath } from "next/cache";

export async function submitApplication(data: Record<string, unknown>) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in to submit an application" };
  }

  const parsed = fullApplicationSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const application = await prisma.loanApplication.create({
    data: {
      userId: session.user.id,
      status: "SUBMITTED",
      ...parsed.data,
    },
  });

  // Also update or create borrower profile
  await prisma.borrowerProfile.upsert({
    where: { userId: session.user.id },
    update: {
      businessName: parsed.data.businessName,
      ein: parsed.data.ein || "",
      businessType: parsed.data.businessType,
    },
    create: {
      userId: session.user.id,
      businessName: parsed.data.businessName,
      ein: parsed.data.ein || "",
      businessType: parsed.data.businessType,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/loans");

  return { success: true, applicationId: application.id };
}

export async function getMyApplications() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.loanApplication.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
}
