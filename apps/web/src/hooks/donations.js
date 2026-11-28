"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { getDonationLink } from "@/components/utils/tools";
import { makeLiveProjectTransaction } from "@/src/lib/mock/live";
import { useLiveTransactions } from "./useLiveTransactions";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export function useDonationsPage(selectedProject) {
  const [donations, setDonations] = useState([]);
  const [loadingDonations, setLoadingDonations] = useState(false);

  const { transactions: liveDonations, freshIds: freshDonationIds } =
    useLiveTransactions(donations, {
      key: selectedProject?.project_uid,
      create: () => makeLiveProjectTransaction(selectedProject),
    });

  const [searchValue, setSearchValue] = useState("");

  const [copiedLink, setCopiedLink] = useState(null);
  const [error, setError] = useState(null);

  // Load donations from backend on mount
  const loadDonations = useCallback(async () => {
    if (!selectedProject?.project_uid) {
      setDonations([]);
      return;
    }

    setLoadingDonations(true);
    setError(null);
    try {
      const res = await fetch(
        `${API}/api/transactions?project_uid=${selectedProject.project_uid}`,
      );

      if (res.ok) {
        const data = await res.json();
        if (data.status === "ok" && Array.isArray(data.transactions)) {
          setDonations(data.transactions);
        } else {
          setDonations([]);
        }
      } else {
        const errorData = await res.json();
        setError(errorData.error || "Failed to load donations");
        setDonations([]);
      }
    } catch (e) {
      console.error("Failed to load donations:", e);
      setError("Failed to load donations");
      setDonations([]);
    } finally {
      setLoadingDonations(false);
    }
  }, [selectedProject?.project_uid]);

  const commentsLoadedRef = useRef(new Set());

  const loadComments = useCallback(async (transactionId) => {
    const id = String(transactionId || "");
    if (!id || commentsLoadedRef.current.has(id)) return;

    commentsLoadedRef.current.add(id);

    try {
      const res = await fetch(
        `${API}/api/transaction/${encodeURIComponent(id)}/comments`,
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setDonations((prev) =>
        (prev || []).map((tx) =>
          String(tx.id) === id ? { ...tx, comments: data.comments || [] } : tx,
        ),
      );
    } catch (e) {
      commentsLoadedRef.current.delete(id);
      console.error("Failed to load comments:", e);
    }
  }, []);

  const filteredDonations = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return liveDonations;
    return liveDonations.filter(
      (donation) =>
        donation.comments?.some((c) => c.comment?.toLowerCase().includes(q)) ||
        donation.amount?.toString().includes(q) ||
        donation.currency_symbol?.toLowerCase().includes(q) ||
        donation.status?.toLowerCase().includes(q),
    );
  }, [searchValue, liveDonations]);

  function copyDonationLink(projectUid) {
    if (!projectUid) return;

    navigator.clipboard.writeText(getDonationLink(projectUid));
    setCopiedLink(projectUid);
    setTimeout(() => setCopiedLink(null), 2000);
  }

  // Add a new donation (this would typically come from the backend)
  function addDonation(donationData) {
    const newDonation = {
      id: Date.now().toString(),
      ...donationData,
      createdAt: new Date().toISOString(),
    };
    setDonations((prev) => [newDonation, ...prev]);
  }

  return {
    donations: liveDonations,
    freshDonationIds,
    loadingDonations,

    searchValue,
    setSearchValue,

    copiedLink,
    setCopiedLink,
    copyDonationLink,

    addDonation,
    loadDonations,
    loadComments,

    error,
    setError,

    filteredDonations,
  };
}
