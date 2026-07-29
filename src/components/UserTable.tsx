"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./UserTable.module.css";
import {
  CARD_STATUSES,
  CARD_STATUS_LABELS,
  KYC_STATUSES,
  KYC_STATUS_LABELS,
  type UsersResponse,
} from "@/lib/users";

const EMPTY_RESPONSE: UsersResponse = {
  users: [],
  page: 1,
  pageSize: 0,
  total: 0,
  totalPages: 1,
};

function CheckIcon() {
  return (
    <svg
      className={styles.check}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 1.667a8.333 8.333 0 1 0 0 16.666 8.333 8.333 0 0 0 0-16.666Zm-1.25 12.05-3.3-3.3 1.18-1.178 2.12 2.12 4.62-4.62 1.18 1.18-5.8 5.798Z" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M2.5 4.167h15l-5.833 6.666v5l-3.334 1.667v-6.667L2.5 4.167Z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M10 3.333A6.667 6.667 0 0 0 3.333 10H1.667L4.167 13.333 6.667 10H5A5 5 0 1 1 10 15a4.94 4.94 0 0 1-2.5-.675l-.833 1.417A6.667 6.667 0 1 0 10 3.333Z" />
    </svg>
  );
}

export default function UserTable() {
  const [data, setData] = useState<UsersResponse>(EMPTY_RESPONSE);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [kycStatus, setKycStatus] = useState("");
  const [cardStatus, setCardStatus] = useState("");
  const [showFilters, setShowFilters] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams({ page: String(page) });
    if (search.trim()) params.set("search", search.trim());
    if (kycStatus) params.set("kycStatus", kycStatus);
    if (cardStatus) params.set("cardStatus", cardStatus);

    try {
      const response = await fetch(`/api/users?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      setData((await response.json()) as UsersResponse);
    } catch {
      setError("Could not load users. Please try again.");
      setData(EMPTY_RESPONSE);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, kycStatus, cardStatus]);

  useEffect(() => {
    const timeout = setTimeout(load, 200);
    return () => clearTimeout(timeout);
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, kycStatus, cardStatus]);

  return (
    <section className={styles.card}>
      {showFilters && (
        <div className={styles.filters}>
          <input
            className={styles.search}
            type="search"
            placeholder="Search by name, email, or user ID"
            aria-label="Search users"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className={styles.select}
            aria-label="Filter by KYC status"
            value={kycStatus}
            onChange={(event) => setKycStatus(event.target.value)}
          >
            <option value="">All KYC statuses</option>
            {KYC_STATUSES.map((status) => (
              <option key={status} value={status}>
                {KYC_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            aria-label="Filter by card status"
            value={cardStatus}
            onChange={(event) => setCardStatus(event.target.value)}
          >
            <option value="">All card statuses</option>
            {CARD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {CARD_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">First Name</th>
              <th scope="col">Last Name</th>
              <th scope="col">ID</th>
              <th scope="col">KYC Status</th>
              <th scope="col">Is Primary</th>
              <th scope="col">Can Withdraw</th>
              <th scope="col">Card Status</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((user) => (
              <tr key={user.id}>
                <td>{user.firstName}</td>
                <td>{user.lastName}</td>
                <td>
                  <a className={styles.idLink} href={`mailto:${user.email}`}>
                    {user.id}
                  </a>
                </td>
                <td>
                  <span className={`${styles.status} ${styles[`status${user.kycStatus}`]}`}>
                    {KYC_STATUS_LABELS[user.kycStatus]}
                  </span>
                </td>
                <td className={styles.center}>
                  {user.isPrimary ? <CheckIcon /> : <span className={styles.dash}>--</span>}
                </td>
                <td className={styles.center}>
                  {user.canWithdraw ? <CheckIcon /> : <span className={styles.dash}>--</span>}
                </td>
                <td>{CARD_STATUS_LABELS[user.cardStatus]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {!isLoading && !error && data.users.length === 0 && (
          <p className={styles.message}>No users match the current filters.</p>
        )}
        {isLoading && data.users.length === 0 && <p className={styles.message}>Loading users…</p>}
        {error && <p className={styles.message}>{error}</p>}
      </div>

      <div className={styles.footer}>
        <span>
          {data.total} {data.total === 1 ? "result" : "results"}
        </span>
        <div className={styles.pagination}>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={data.page <= 1}
          >
            Previous
          </button>
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((current) => Math.min(data.totalPages, current + 1))}
            disabled={data.page >= data.totalPages}
          >
            Next
          </button>
        </div>
        <div>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={showFilters ? "Hide filters" : "Show filters"}
            onClick={() => setShowFilters((current) => !current)}
          >
            <FilterIcon />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Refresh users"
            onClick={load}
          >
            <RefreshIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
