import UserTable from "@/components/UserTable";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>KYC User Management</h1>
        <p className={styles.subtitle}>
          Review customer identity verification status, card issuance, and account permissions.
        </p>
      </header>
      <UserTable />
    </main>
  );
}
