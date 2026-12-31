const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  // Check if admin exists
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

  if (admin) {
    // Update existing admin password
    await prisma.user.update({
      where: { id: admin.id },
      data: { password: hashedPassword, mustChangePassword: false },
    });
    console.log('Admin password reset successfully:', admin.email);
  } else {
    // Create admin if doesn't exist
    const newAdmin = await prisma.user.create({
      data: {
        email: 'admin@szabist.edu.pk',
        name: 'System Admin',
        password: hashedPassword,
        role: 'ADMIN',
        mustChangePassword: false,
      },
    });
    console.log('Admin created:', newAdmin.email);
  }

  // Also list all users to confirm
  const users = await prisma.user.findMany({ select: { id: true, email: true, role: true, mustChangePassword: true } });
  console.log('All users:', JSON.stringify(users, null, 2));
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
