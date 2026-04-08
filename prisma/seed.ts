import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@quadjlending.com" },
    update: {},
    create: {
      email: "admin@quadjlending.com",
      passwordHash: adminPassword,
      firstName: "Admin",
      lastName: "User",
      phone: "5555550000",
      role: "ADMIN",
    },
  });
  console.log(`Admin user created: ${admin.email}`);

  // Create sample borrower
  const borrowerPassword = await bcrypt.hash("borrower123", 12);
  const borrower = await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {},
    create: {
      email: "john@example.com",
      passwordHash: borrowerPassword,
      firstName: "John",
      lastName: "Smith",
      phone: "5555551234",
      role: "BORROWER",
    },
  });

  await prisma.borrowerProfile.upsert({
    where: { userId: borrower.id },
    update: {},
    create: {
      userId: borrower.id,
      businessName: "Smith Real Estate LLC",
      ein: "12-3456789",
      businessType: "LLC",
      address: "456 Oak Ave",
      city: "Austin",
      state: "TX",
      zip: "73301",
    },
  });

  // Create a sample application
  const application = await prisma.loanApplication.create({
    data: {
      userId: borrower.id,
      status: "SUBMITTED",
      businessName: "Smith Real Estate LLC",
      ein: "12-3456789",
      businessType: "LLC",
      loanAmount: 250000,
      loanPurpose: "Purchase",
      propertyAddress: "789 Elm St",
      propertyCity: "Austin",
      propertyState: "TX",
      propertyZip: "73301",
      propertyType: "Single Family",
      estimatedPropertyValue: 350000,
      creditScoreRange: "700-749",
      annualRevenue: 500000,
      existingDebtAmount: 100000,
      additionalNotes:
        "Looking to purchase and renovate a single-family home for resale.",
    },
  });
  console.log(`Sample application created: ${application.id}`);

  console.log("\nSeed complete!");
  console.log("---");
  console.log("Admin login:    admin@quadjlending.com / admin123");
  console.log("Borrower login: john@example.com / borrower123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
