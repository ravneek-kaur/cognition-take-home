"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useActingStaff } from "./ActingStaffProvider";
import {
  CASE_STATUS_LABELS,
  STAFF_ID_HEADER,
  type CaseStatus,
  type DecisionAction,
} from "@/lib/users";
import styles from "./CaseDecision.module.css";

export default function CaseDecision({
  caseId,
  status,
}: {
  caseId: number;
  status: CaseStatus;
}) {
  const router = useRouter();
  const { actingStaff } = useActingStaff();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decide = async (action: DecisionAction) => {
    if (!actingStaff) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/cases/${caseId}/decision`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          [STAFF_ID_HEADER]: String(actingStaff.id),
        },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        const { error: message } = (await response.json()) as { error?: string };
        setError(message ?? "Could not record the decision.");
        return;
      }

      router.refresh();
    } catch {
      setError("Could not record the decision.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>Decision</h2>

      {actingStaff?.role === "REVIEWER" ? (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.approve}
            onClick={() => decide("APPROVE")}
            disabled={isSubmitting || status === "APPROVED"}
          >
            Approve
          </button>
          <button
            type="button"
            className={styles.reject}
            onClick={() => decide("REJECT")}
            disabled={isSubmitting || status === "REJECTED"}
          >
            Reject
          </button>
          <span className={styles.note}>
            Current status: {CASE_STATUS_LABELS[status]}
          </span>
        </div>
      ) : (
        <p className={styles.note}>
          {actingStaff
            ? `${actingStaff.name} has viewer access — only reviewers can approve or reject cases.`
            : "Select the review staff you are acting as to record a decision."}
        </p>
      )}

      {error && <p className={styles.error}>{error}</p>}
    </section>
  );
}
