import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Staff } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function GET() {
  const staff = await prisma.reviewStaff.findMany({
    orderBy: { id: "asc" },
    select: { id: true, name: true, role: true },
  });

  return NextResponse.json({ staff: staff as Staff[] });
}
