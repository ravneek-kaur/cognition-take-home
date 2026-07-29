import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STAFF_ROLE_LABELS, type StaffRole } from "@/lib/users";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const MAX_ENTRIES = 200;

export default async function AuditLogPage() {
  const entries = await prisma.auditLog.findMany({
    orderBy: { timestamp: "desc" },
    take: MAX_ENTRIES,
    include: { staff: true },
  });

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Audit Log</h1>
        <p className={styles.subtitle}>Every case decision, most recent first.</p>
      </header>

      <section className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Timestamp</th>
              <th scope="col">Staff</th>
              <th scope="col">Case</th>
              <th scope="col">Action</th>
              <th scope="col">Previous Status</th>
              <th scope="col">New Status</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td className={styles.timestamp}>{entry.timestamp.toISOString()}</td>
                <td>
                  {entry.staff.name} ({STAFF_ROLE_LABELS[entry.staff.role as StaffRole]})
                </td>
                <td>
                  <Link className={styles.caseLink} href={`/cases/${entry.caseId}`}>
                    #{entry.caseId}
                  </Link>
                </td>
                <td>{entry.action}</td>
                <td>{entry.previousStatus}</td>
                <td>{entry.newStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {entries.length === 0 && (
          <p className={styles.message}>No decisions have been recorded yet.</p>
        )}
      </section>
    </main>
  );
}
