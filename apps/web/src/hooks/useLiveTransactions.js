"use client";

import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { failureReasonFor } from "@/src/lib/mock/failure";

const FLUSH_MS = 150;
const FIRST_DELAY = [200, 600];
const MAX_TRANSACTIONS = 500;

const CREATED_DELAY = [600, 1200];
const PAYMENT_DELAY = [800, 1500];
const PROCESSING_DELAY = [700, 1200];
const FAILURE_CHANCE = 0.15;

function randomBetween([min, max]) {
  return min + Math.random() * (max - min);
}

function advance(transaction, now, successStatus) {
  if (!transaction.nextStatusAt || transaction.nextStatusAt > now) {
    return transaction;
  }

  if (transaction.statusStep === 0) {
    return {
      ...transaction,
      status: "pending",
      statusStep: 1,
      nextStatusAt: now + randomBetween(PAYMENT_DELAY),
    };
  }

  if (transaction.statusStep === 1) {
    return {
      ...transaction,
      status: "processing",
      statusStep: 2,
      nextStatusAt: now + randomBetween(PROCESSING_DELAY),
    };
  }

  const failed = Math.random() < FAILURE_CHANCE;

  return {
    ...transaction,
    status: failed ? "failed" : successStatus,
    ...(failed ? failureReasonFor(transaction.id) : {}),
    statusStep: 3,
    nextStatusAt: 0,
  };
}

export function useLiveTransactions(
  transactions,
  {
    key,
    create,
    enabled = MOCKS_ENABLED,
    successStatus = "confirmed",
    produceMs = 1000,
    batchMin = 1,
    batchMax = 1,
  } = {},
) {
  const [added, setAdded] = useState([]);
  const [changedIds, setChangedIds] = useState([]);
  const [limitReached, setLimitReached] = useState(false);
  const liveRef = useRef([]);
  const baseCountRef = useRef(0);
  const pendingRef = useRef(new Set());
  const createRef = useRef(create);
  const successStatusRef = useRef(successStatus);

  useEffect(() => {
    baseCountRef.current = (transactions || []).length;
  }, [transactions]);

  useEffect(() => {
    createRef.current = create;
  }, [create]);

  useEffect(() => {
    successStatusRef.current = successStatus;
  }, [successStatus]);

  useEffect(() => {
    liveRef.current = [];
    pendingRef.current = new Set();
    setAdded([]);
    setChangedIds([]);
    setLimitReached(false);

    if (!enabled || !key) return;

    let alive = true;
    let produceTimer;
    let flushTimer;

    const produce = () => {
      if (!alive) return;

      const now = Date.now();
      const pending = pendingRef.current;

      const advanced = liveRef.current.map((transaction) => {
        const next = advance(transaction, now, successStatusRef.current);
        if (next !== transaction) pending.add(String(transaction.id));
        return next;
      });

      const remaining =
        MAX_TRANSACTIONS - liveRef.current.length - baseCountRef.current;

      if (remaining <= 0) {
        liveRef.current = advanced;
        setLimitReached(true);
        return;
      }

      const count = Math.min(
        batchMin + Math.floor(Math.random() * (batchMax - batchMin + 1)),
        remaining,
      );
      const batch = [];

      for (let index = 0; index < count; index += 1) {
        const transaction = createRef.current?.();
        if (transaction?.id) {
          pending.add(String(transaction.id));
          batch.push({
            ...transaction,
            status: "created",
            statusStep: 0,
            nextStatusAt: now + randomBetween(CREATED_DELAY),
          });
        }
      }

      liveRef.current = [...batch, ...advanced].slice(0, MAX_TRANSACTIONS);

      if (liveRef.current.length + baseCountRef.current >= MAX_TRANSACTIONS) {
        setLimitReached(true);
        return;
      }

      produceTimer = setTimeout(produce, produceMs);
    };

    const flush = () => {
      if (!alive) return;

      if (pendingRef.current.size) {
        const changed = [...pendingRef.current];
        pendingRef.current.clear();
        const snapshot = liveRef.current;

        startTransition(() => {
          setAdded(snapshot);
          setChangedIds(changed);
        });
      }

      flushTimer = setTimeout(flush, FLUSH_MS);
    };

    produceTimer = setTimeout(produce, randomBetween(FIRST_DELAY));
    flushTimer = setTimeout(flush, FLUSH_MS);

    return () => {
      alive = false;
      clearTimeout(produceTimer);
      clearTimeout(flushTimer);
    };
  }, [enabled, key, produceMs, batchMin, batchMax]);

  const rows = useMemo(() => {
    const base = transactions || [];

    if (!added.length) return base.slice(0, MAX_TRANSACTIONS);

    const existing = new Set(base.map((transaction) => String(transaction.id)));

    return [
      ...added.filter((transaction) => !existing.has(String(transaction.id))),
      ...base,
    ].slice(0, MAX_TRANSACTIONS);
  }, [added, transactions]);

  const freshIds = useMemo(
    () => added.map((transaction) => String(transaction.id)),
    [added],
  );

  return { transactions: rows, freshIds, changedIds, limitReached };
}
