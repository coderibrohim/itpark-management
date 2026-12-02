import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase/firebase";

/**
 * Firestore kolleksiyasini real vaqtda kuzatadi.
 *
 * useCollection("students")
 * useCollection("attendance", { where: ["date", "==", "2026-11-25"] })
 * useCollection("students", { enabled: false })  // so'rov yubormaydi
 */
export default function useCollection(name, options = {}) {
  const { enabled = true, where: whereClause } = options;
  const [field, op, value] = whereClause || [];

  const [state, setState] = useState({ data: [], loading: true, error: "" });

  useEffect(() => {
    if (!enabled) return;

    const ref = collection(db, name);
    const q = field ? query(ref, where(field, op, value)) : ref;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setState({
          data: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
          loading: false,
          error: "",
        });
      },
      (error) => {
        console.error(`"${name}" kolleksiyasini o'qishda xatolik:`, error);
        setState({ data: [], loading: false, error: error.message });
      }
    );

    return () => unsubscribe();
  }, [name, enabled, field, op, value]);

  if (!enabled) return { data: [], loading: false, error: "" };
  return state;
}
