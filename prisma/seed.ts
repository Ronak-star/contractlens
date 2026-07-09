import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 12);

  await prisma.user.upsert({
    where: { email: "demo@demo.com" },
    update: {},
    create: {
      name: "Demo Reviewer",
      email: "demo@demo.com",
      passwordHash,
    },
  });

  console.log("Seeded demo user -> demo@demo.com / demo1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
