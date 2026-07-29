"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Staff } from "@/lib/users";

const STORAGE_KEY = "kyc.actingStaffId";

type ActingStaffContextValue = {
  staff: Staff[];
  actingStaff: Staff | null;
  setActingStaffId: (id: number) => void;
};

const ActingStaffContext = createContext<ActingStaffContextValue>({
  staff: [],
  actingStaff: null,
  setActingStaffId: () => {},
});

export function useActingStaff() {
  return useContext(ActingStaffContext);
}

export default function ActingStaffProvider({ children }: { children: React.ReactNode }) {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [actingStaffId, setActingStaffIdState] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const response = await fetch("/api/staff");
      if (!response.ok) return;
      const { staff: loaded } = (await response.json()) as { staff: Staff[] };
      if (cancelled) return;

      setStaff(loaded);
      const stored = Number(window.localStorage.getItem(STORAGE_KEY));
      const restored = loaded.find((member) => member.id === stored);
      setActingStaffIdState(restored?.id ?? loaded[0]?.id ?? null);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const setActingStaffId = useCallback((id: number) => {
    setActingStaffIdState(id);
    window.localStorage.setItem(STORAGE_KEY, String(id));
  }, []);

  const value = useMemo(
    () => ({
      staff,
      actingStaff: staff.find((member) => member.id === actingStaffId) ?? null,
      setActingStaffId,
    }),
    [staff, actingStaffId, setActingStaffId],
  );

  return <ActingStaffContext.Provider value={value}>{children}</ActingStaffContext.Provider>;
}
