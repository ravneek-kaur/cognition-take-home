import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getActingStaff } from "@/lib/auth";
import { DECISION_OUTCOMES, isDecisionAction } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const caseId = Number((await context.params).id);
  if (!Number.isInteger(caseId)) {
    return NextResponse.json({ error: "Invalid case id." }, { status: 400 });
  }

  const staff = await getActingStaff(request);
  if (!staff) {
    return NextResponse.json({ error: "No review staff selected." }, { status: 401 });
  }
  if (staff.role !== "REVIEWER") {
    return NextResponse.json(
      { error: "Only reviewers can approve or reject cases." },
      { status: 403 },
    );
  }

  let action: unknown;
  try {
    action = (await request.json())?.action;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  if (typeof action !== "string" || !isDecisionAction(action)) {
    return NextResponse.json(
      { error: "action must be one of APPROVE, REJECT." },
      { status: 400 },
    );
  }

  const existing = await prisma.case.findUnique({
    where: { id: caseId },
    select: { status: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const newStatus = DECISION_OUTCOMES[action];
  if (existing.status === newStatus) {
    return NextResponse.json(
      { error: `Case is already ${newStatus.toLowerCase()}.` },
      { status: 409 },
    );
  }

  const [updated, auditLog] = await prisma.$transaction([
    prisma.case.update({ where: { id: caseId }, data: { status: newStatus } }),
    prisma.auditLog.create({
      data: {
        staffId: staff.id,
        caseId,
        action,
        previousStatus: existing.status,
        newStatus,
      },
    }),
  ]);

  return NextResponse.json({
    case: { id: updated.id, status: updated.status },
    auditLog: { id: auditLog.id, timestamp: auditLog.timestamp.toISOString() },
  });
}
