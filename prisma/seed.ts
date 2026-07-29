import { PrismaClient } from "@prisma/client";
import type { CardStatus, KycStatus } from "../src/lib/users";

const prisma = new PrismaClient();

const FIRST_NAMES = [
  "Mitchell",
  "Katy",
  "Elise",
  "Josh",
  "Natalie",
  "Darcie",
  "Antonio",
  "Alec",
  "Jones",
  "Priya",
  "Marcus",
  "Ingrid",
  "Omar",
  "Sofia",
  "Liam",
  "Hana",
  "Diego",
  "Nora",
  "Tobias",
  "Amara",
];

const LAST_NAMES = [
  "Hall",
  "Palmer",
  "Hill",
  "Stevens",
  "Harrison",
  "Chavez",
  "Lane",
  "Young",
  "Henry",
  "Okafor",
  "Reyes",
  "Novak",
  "Haddad",
  "Bianchi",
  "Nguyen",
  "Sato",
  "Moreau",
  "Kowalski",
  "Andersen",
  "Silva",
];

/** Deterministic pseudo-random generator so reseeding produces the same data. */
function makeRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function statusesFor(random: number): {
  kycStatus: KycStatus;
  cardStatus: CardStatus;
  isPrimary: boolean;
  canWithdraw: boolean;
} {
  if (random < 0.45) {
    return {
      kycStatus: "SUCCESS",
      cardStatus: "ACTIVATED",
      isPrimary: true,
      canWithdraw: true,
    };
  }
  if (random < 0.85) {
    return {
      kycStatus: "PENDING",
      cardStatus: "PENDING",
      isPrimary: false,
      canWithdraw: false,
    };
  }
  return {
    kycStatus: "FAILED",
    cardStatus: "BLOCKED",
    isPrimary: false,
    canWithdraw: false,
  };
}

const USER_COUNT = 120;

async function main() {
  const random = makeRandom(20260729);

  await prisma.user.deleteMany();

  const users = Array.from({ length: USER_COUNT }, (_, index) => {
    const firstName = FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(random() * LAST_NAMES.length)];
    const id = 2000 + index * 7 + Math.floor(random() * 5);

    return {
      id,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${id}@example.com`,
      ...statusesFor(random()),
    };
  });

  await prisma.user.createMany({ data: users });

  console.log(`Seeded ${users.length} users.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
