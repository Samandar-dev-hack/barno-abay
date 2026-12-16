import { hashPassword } from "../src/lib/auth/password";
import { getStore } from "../src/lib/store";

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.error("Foydalanish: pnpm admin:create <email> <parol>");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Parol kamida 8 belgi bo'lsin");
    process.exit(1);
  }
  const admin = await getStore().createAdmin(email, await hashPassword(password));
  console.log(`Admin tayyor: ${admin.email}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
