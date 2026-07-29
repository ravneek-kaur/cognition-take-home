import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  PAGE_SIZE,
  isCardStatus,
  isCaseStatus,
  isKycStatus,
  type CaseRow,
  type CasesResponse,
} from "@/lib/users";

export const dynamic = "force-dynamic";

function buildWhere(params: URLSearchParams): Prisma.CaseWhereInput {
  const where: Prisma.CaseWhereInput = {};
  const user: Prisma.UserWhereInput = {};

  const caseStatus = params.get("caseStatus");
  if (caseStatus && isCaseStatus(caseStatus)) {
    where.status = caseStatus;
  }

  const kycStatus = params.get("kycStatus");
  if (kycStatus && isKycStatus(kycStatus)) {
    user.kycStatus = kycStatus;
  }

  const cardStatus = params.get("cardStatus");
  if (cardStatus && isCardStatus(cardStatus)) {
    user.cardStatus = cardStatus;
  }

  const search = params.get("search")?.trim();
  if (search) {
    const id = Number(search);
    user.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
      ...(Number.isInteger(id) ? [{ id }] : []),
    ];
  }

  if (Object.keys(user).length > 0) {
    where.user = user;
  }

  return where;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requestedPage = Number(params.get("page"));
  const where = buildWhere(params);

  const total = await prisma.case.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, totalPages)
      : 1;

  const cases = await prisma.case.findMany({
    where,
    orderBy: [
      { user: { lastName: "asc" } },
      { user: { firstName: "asc" } },
      { userId: "asc" },
    ],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      status: true,
      createdAt: true,
      user: {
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
      },
    },
  });

  const body: CasesResponse = {
    cases: cases.map((kycCase) => ({
      ...kycCase,
      createdAt: kycCase.createdAt.toISOString(),
    })) as CaseRow[],
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages,
  };

  return NextResponse.json(body);
}
