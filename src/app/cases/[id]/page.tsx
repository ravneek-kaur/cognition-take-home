import Link from "next/link";
import { notFound } from "next/navigation";
import CaseDecision from "@/components/CaseDecision";
import { prisma } from "@/lib/prisma";
import {
  CARD_STATUS_LABELS,
  CASE_STATUS_LABELS,
  KYC_STATUS_LABELS,
  type CardStatus,
  type CaseStatus,
  type KycStatus,
} from "@/lib/users";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

/** Placeholder document set; uploads are out of scope. */
function mockDocuments(userId: number) {
  return [
    { name: `passport-${userId}.pdf`, kind: "Identity document", size: "1.4 MB" },
    { name: `proof-of-address-${userId}.pdf`, kind: "Proof of address", size: "820 KB" },
    { name: `selfie-${userId}.jpg`, kind: "Liveness check", size: "512 KB" },
  ];
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const caseId = Number((await params).id);
  if (!Number.isInteger(caseId)) {
    notFound();
  }

  const kycCase = await prisma.case.findUnique({
    where: { id: caseId },
    include: {
      user: true,
      auditLogs: {
        orderBy: { timestamp: "desc" },
        include: { staff: true },
      },
    },
  });

  if (!kycCase) {
    notFound();
  }

  const { user } = kycCase;
  const details = [
    { label: "First Name", value: user.firstName },
    { label: "Last Name", value: user.lastName },
    { label: "User ID", value: String(user.id) },
    { label: "Email", value: user.email },
    { label: "KYC Status", value: KYC_STATUS_LABELS[user.kycStatus as KycStatus] },
    { label: "Card Status", value: CARD_STATUS_LABELS[user.cardStatus as CardStatus] },
    { label: "Is Primary", value: user.isPrimary ? "Yes" : "No" },
    { label: "Can Withdraw", value: user.canWithdraw ? "Yes" : "No" },
    { label: "Case Opened", value: kycCase.createdAt.toISOString().slice(0, 10) },
  ];

  return (
    <main className={styles.main}>
      <Link className={styles.back} href="/">
        ← Back to review queue
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>
          Case #{kycCase.id} — {user.firstName} {user.lastName}
        </h1>
        <span className={`${styles.badge} ${styles[`badge${kycCase.status}`]}`}>
          {CASE_STATUS_LABELS[kycCase.status as CaseStatus]}
        </span>
      </header>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Customer</h2>
        <dl className={styles.details}>
          {details.map((detail) => (
            <div key={detail.label} className={styles.detail}>
              <dt className={styles.detailLabel}>{detail.label}</dt>
              <dd className={styles.detailValue}>{detail.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Documents</h2>
        <ul className={styles.documents}>
          {mockDocuments(user.id).map((document) => (
            <li key={document.name} className={styles.document}>
              <span className={styles.documentName}>{document.name}</span>
              <span className={styles.documentMeta}>
                {document.kind} · {document.size}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.note}>Sample documents — uploads are not implemented.</p>
      </section>

      <CaseDecision caseId={kycCase.id} status={kycCase.status as CaseStatus} />

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Case history</h2>
        {kycCase.auditLogs.length === 0 ? (
          <p className={styles.note}>No decisions recorded yet.</p>
        ) : (
          <ul className={styles.history}>
            {kycCase.auditLogs.map((entry) => (
              <li key={entry.id} className={styles.historyItem}>
                <span className={styles.historyTime}>{entry.timestamp.toISOString()}</span>
                <span>
                  {entry.staff.name} — {entry.action} ({entry.previousStatus} → {entry.newStatus})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
