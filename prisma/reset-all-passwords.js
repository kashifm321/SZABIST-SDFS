const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const users = await prisma.user.findMany();
  
  for (const u of users) {
    await prisma.user.update({
      where: { id: u.id },
      data: { password: hashedPassword, mustChangePassword: false },
    });
    console.log(`Reset password for: ${u.email} (${u.role})`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
