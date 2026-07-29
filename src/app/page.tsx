import CaseTable from "@/components/CaseTable";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Review Queue</h1>
        <p className={styles.subtitle}>
          Select a case to review the customer&apos;s identity verification and documents.
        </p>
      </header>
      <CaseTable />
    </main>
  );
}
