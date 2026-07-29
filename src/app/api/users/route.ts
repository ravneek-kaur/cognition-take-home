import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PAGE_SIZE,
  isCardStatus,
  isKycStatus,
  type UsersResponse,
  type UserRow,
} from "@/lib/users";

export const dynamic = "force-dynamic";

function buildWhere(params: URLSearchParams): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};

  const kycStatus = params.get("kycStatus");
  if (kycStatus && isKycStatus(kycStatus)) {
    where.kycStatus = kycStatus;
  }

  const cardStatus = params.get("cardStatus");
  if (cardStatus && isCardStatus(cardStatus)) {
    where.cardStatus = cardStatus;
  }

  const search = params.get("search")?.trim();
  if (search) {
    const id = Number(search);
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
      ...(Number.isInteger(id) ? [{ id }] : []),
    ];
  }

  return where;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requestedPage = Number(params.get("page"));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const where = buildWhere(params);

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        kycStatus: true,
        isPrimary: true,
        canWithdraw: true,
        cardStatus: true,
      },
    }),
  ]);

  const body: UsersResponse = {
    users: users as UserRow[],
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };

  return NextResponse.json(body);
}
