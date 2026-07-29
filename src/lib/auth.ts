import { prisma } from "./prisma";
import { STAFF_ID_HEADER, type Staff } from "./users";

/**
 * Resolves the review staff a request is acting as. The client picks the staff
 * member, so the role attached to it must always be re-read from the database.
 */
export async function getActingStaff(request: Request): Promise<Staff | null> {
  const header = request.headers.get(STAFF_ID_HEADER);
  const id = Number(header);
  if (!header || !Number.isInteger(id)) {
    return null;
  }

  const staff = await prisma.reviewStaff.findUnique({
    where: { id },
    select: { id: true, name: true, role: true },
  });

  return staff as Staff | null;
}
