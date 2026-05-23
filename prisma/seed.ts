import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";
import {
  EventStatus,
  GuestCategory,
  PrismaClient,
  RsvpStatus,
  UserRole,
} from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the seed.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const password = "Password123!";

const users = [
  {
    name: "Super Admin",
    email: "superadmin@eventpass.local",
    role: UserRole.SUPER_ADMIN,
  },
  {
    name: "Event Manager",
    email: "manager@eventpass.local",
    role: UserRole.EVENT_MANAGER,
  },
  {
    name: "Scanner Staff",
    email: "scanner@eventpass.local",
    role: UserRole.SCANNER_STAFF,
  },
  {
    name: "Client Viewer",
    email: "client@eventpass.local",
    role: UserRole.CLIENT_VIEWER,
  },
] as const;

const sampleGuests = [
  ["Ahmad Fauzan", "081234560001", "ahmad@example.com", "Acme Corp", GuestCategory.VIP],
  ["Budi Santoso", "081234560002", "budi@example.com", "Nusantara Group", GuestCategory.REGULAR],
  ["Citra Lestari", "081234560003", "citra@example.com", "Media One", GuestCategory.MEDIA],
  ["Dewi Anggraini", "081234560004", "dewi@example.com", "Acme Corp", GuestCategory.VVIP],
  ["Eko Prasetyo", "081234560005", "eko@example.com", "Vendor Hub", GuestCategory.VENDOR],
  ["Fitri Handayani", "081234560006", "fitri@example.com", "Family", GuestCategory.FAMILY],
  ["Gilang Ramadhan", "081234560007", "gilang@example.com", "Sponsor Co", GuestCategory.SPONSOR],
  ["Hana Putri", "081234560008", "hana@example.com", "EventPass", GuestCategory.STAFF],
  ["Indra Wijaya", "081234560009", "indra@example.com", "Nusantara Group", GuestCategory.REGULAR],
  ["Joko Saputra", "081234560010", "joko@example.com", "Acme Corp", GuestCategory.VIP],
  ["Kartika Sari", "081234560011", "kartika@example.com", "Media One", GuestCategory.MEDIA],
  ["Lukman Hakim", "081234560012", "lukman@example.com", "Vendor Hub", GuestCategory.VENDOR],
  ["Maya Permata", "081234560013", "maya@example.com", "Sponsor Co", GuestCategory.SPONSOR],
  ["Nadia Zahra", "081234560014", "nadia@example.com", "Acme Corp", GuestCategory.VVIP],
  ["Oscar Mahendra", "081234560015", "oscar@example.com", "Nusantara Group", GuestCategory.REGULAR],
  ["Putri Amelia", "081234560016", "putri@example.com", "Family", GuestCategory.FAMILY],
  ["Rafi Nugroho", "081234560017", "rafi@example.com", "EventPass", GuestCategory.STAFF],
  ["Salsa Kirana", "081234560018", "salsa@example.com", "Media One", GuestCategory.MEDIA],
  ["Taufik Hidayat", "081234560019", "taufik@example.com", "Vendor Hub", GuestCategory.VENDOR],
  ["Wulan Maharani", "081234560020", "wulan@example.com", "Sponsor Co", GuestCategory.VIP],
] as const;

function createQrToken(index: number) {
  return `EVT-CORP-2026-GST-${String(index + 1).padStart(4, "0")}`;
}

async function main() {
  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.souvenirRedemption.deleteMany();
  await prisma.checkin.deleteMany();
  await prisma.offlineDevice.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const createdUsers = await Promise.all(
    users.map((user) =>
      prisma.user.create({
        data: {
          ...user,
          password: hashedPassword,
        },
      }),
    ),
  );

  const eventManager = createdUsers.find(
    (user) => user.role === UserRole.EVENT_MANAGER,
  );

  if (!eventManager) {
    throw new Error("EVENT_MANAGER seed user was not created.");
  }

  const event = await prisma.event.create({
    data: {
      name: "Corporate Gathering 2026",
      slug: "corporate-gathering-2026",
      clientName: "Acme Corp",
      venue: "Hotel Example",
      address: "Jl. Contoh No. 1",
      description: "Sample event for EventPass QR development.",
      startDate: new Date("2026-06-01T10:00:00.000Z"),
      endDate: new Date("2026-06-01T14:00:00.000Z"),
      status: EventStatus.ACTIVE,
      ownerId: eventManager.id,
    },
  });

  await prisma.guest.createMany({
    data: sampleGuests.map(
      ([name, phone, email, institution, category], index) => ({
        eventId: event.id,
        name,
        phone,
        email,
        institution,
        category,
        tableNumber: `T${Math.floor(index / 4) + 1}`,
        companionAllowed: index % 3 === 0 ? 1 : 0,
        rsvpStatus: index % 5 === 0 ? RsvpStatus.PENDING : RsvpStatus.CONFIRMED,
        qrToken: createQrToken(index),
        notes: category === GuestCategory.VIP ? "Priority guest" : null,
      }),
    ),
  });

  console.log("Seed completed.");
  console.log(`Default password: ${password}`);
  console.log("Users:");
  users.forEach((user) => console.log(`- ${user.email} (${user.role})`));
  console.log(`Event: ${event.name}`);
  console.log(`Guests: ${sampleGuests.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
