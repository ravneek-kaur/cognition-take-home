"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActingStaff } from "./ActingStaffProvider";
import { STAFF_ROLE_LABELS } from "@/lib/users";
import styles from "./AppHeader.module.css";

const LINKS = [
  { href: "/", label: "Case Queue" },
  { href: "/audit-log", label: "Audit Log" },
];

export default function AppHeader() {
  const pathname = usePathname();
  const { staff, actingStaff, setActingStaffId } = useActingStaff();

  return (
    <header className={styles.header}>
      <div className={styles.brand}>KYC User Management</div>

      <nav className={styles.nav}>
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={pathname === link.href ? styles.linkActive : styles.link}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <label className={styles.actingAs}>
        <span className={styles.actingAsLabel}>Acting as</span>
        <select
          className={styles.select}
          aria-label="Acting as review staff"
          value={actingStaff?.id ?? ""}
          onChange={(event) => setActingStaffId(Number(event.target.value))}
          disabled={staff.length === 0}
        >
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} ({STAFF_ROLE_LABELS[member.role]})
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
