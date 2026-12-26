// usePaymentsPage.js
"use client";

import { useTonWallet } from "@tonconnect/ui-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTonProof } from "@/components/ton-proof-manager";
import { DEV_WALLET_ENABLED } from "@/src/lib/dev-wallet";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { makeLiveProjectTransaction } from "@/src/lib/mock/live";
import { buildTonProofBody, markWalletAuthed } from "@/src/lib/ton-proof";
import { useAppWallet } from "./useAppWallet";
import { useLiveTransactions } from "./useLiveTransactions";
import { useProjects } from "./useProjects";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export function usePaymentsPage() {
  const wallet = useAppWallet();
  const tonWallet = useTonWallet();
  const { requestProof, markSpent } = useTonProof();

  const {
    projects,
    setProjects,
    networks,
    selectedProject,
    selectedNetwork,
    networksMap,
    loadingProjects,
    setSelectedProject,
  } = useProjects(wallet);

  const [transactions, setTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(false);

  const { transactions: liveTransactions, changedIds: changedTransactionIds } =
    useLiveTransactions(transactions, {
      key: selectedProject?.project_uid,
      create: () => makeLiveProjectTransaction(selectedProject),
      enabled: MOCKS_ENABLED,
      produceMs: 200,
      batchMin: 1,
      batchMax: 2,
    });

  const [searchValue, setSearchValue] = useState("");
  const [sheetMode, setSheetMode] = useState(null);

  const [callbackIds, setCallbackIds] = useState("");
  const [sendingCallbacks, setSendingCallbacks] = useState(false);
  const [callbackError, setCallbackError] = useState(null);

  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("en");
  const [successUrl, setSuccessUrl] = useState("");
  const [failedUrl, setFailedUrl] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [walletAddressInput, setWalletAddressInput] = useState("");

  const [creatingTx, setCreatingTx] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [createdTx, setCreatedTx] = useState(null);

  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [projectNameInput, setProjectNameInput] = useState("");
  const [minAmountInput, setMinAmountInput] = useState("");
  const [maxAmountInput, setMaxAmountInput] = useState("");
  const [projectActionError, setProjectActionError] = useState(null);
  const [updatingProject, setUpdatingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  useEffect(() => {
    if (!selectedProject) return;

    setWalletAddressInput(selectedProject.wallet_address ?? "");
    setAmountInput("");
    setTitle("");
    setLanguage("en");
    setSuccessUrl("");
    setFailedUrl("");
    setCallbackUrl("");
    setCreateError(null);
    setCreatedTx(null);

    setProjectNameInput(selectedProject.project_name ?? "");
    setProjectActionError(null);
    setDeleteConfirmInput("");
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject?.project_uid) {
      setTransactions([]);
      return;
    }

    let cancelled = false;

    async function loadTx() {
      setLoadingTx(true);
      try {
        const res = await fetch(
          `${API}/api/transactions?project_uid=${selectedProject.project_uid}`,
        );
        const data = await res.json();
        if (cancelled) return;
        setTransactions(
          Array.isArray(data.transactions) ? data.transactions : [],
        );
      } catch (e) {
        console.error(e);
        if (!cancelled) setTransactions([]);
      } finally {
        if (!cancelled) setLoadingTx(false);
      }
    }

    loadTx();

    return () => {
      cancelled = true;
    };
  }, [selectedProject]);

  const filteredTransactions = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return liveTransactions || [];
    return (liveTransactions || []).filter((tx) =>
      tx.id?.toLowerCase().includes(q),
    );
  }, [searchValue, liveTransactions]);

  async function sendCallbacks() {
    const ids = (callbackIds || "")
      .split(/[\s,]+/)
      .map((v) => v.trim())
      .filter(Boolean);

    if (!ids.length) return;

    setCallbackError(null);
    setSendingCallbacks(true);
    try {
      const res = await fetch(`${API}/api/transactions/callbacks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tx_ids: ids }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.error || data?.message || `HTTP ${res.status}`);
      }

      setSheetMode(null);
    } catch (e) {
      console.error(e);
      setCallbackError(String(e?.message || e));
    } finally {
      setSendingCallbacks(false);
    }
  }

  async function createTransaction() {
    setCreateError(null);
    setCreatedTx(null);

    if (!selectedProject?.project_uid) {
      setCreateError("No project selected");
      return;
    }

    if (!amountInput || !walletAddressInput) {
      setCreateError("Amount and destination wallet address are required");
      return;
    }

    if (!MOCKS_ENABLED && !DEV_WALLET_ENABLED && !tonWallet?.account?.address) {
      setCreateError("Wallet not connected");
      return;
    }

    setCreatingTx(true);
    try {
      const buildRequest = (tonProof) => ({
        project_uid: selectedProject.project_uid,
        amount: amountInput,
        currency: selectedProject.currency_symbol ?? "GRAM",
        success_url: successUrl,
        failed_url: failedUrl,
        callback_url: callbackUrl,
        wallet_id: wallet,
        wallet_address: walletAddressInput,
        title: title || undefined,
        language: language || undefined,
        ton_proof: tonProof,
      });

      const postTransaction = (body) =>
        fetch(`${API}/api/transaction/no_signature`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

      let res;
      let data;
      let proofAccount = null;
      let proofPayload = null;

      for (let attempt = 0; attempt < 2; attempt++) {
        let tonProof;

        if (!MOCKS_ENABLED && !DEV_WALLET_ENABLED) {
          // ton_proof payloads are single-use: a spent proof forces a wallet
          // reconnect so the wallet signs a fresh backend-issued payload.
          const { account, item } = await requestProof({
            force: attempt > 0,
          });
          tonProof = buildTonProofBody(account, item);
          proofAccount = account;
          proofPayload = item?.proof?.payload;
        }

        res = await postTransaction(buildRequest(tonProof));
        data = await res.json();

        const proofError =
          data?.error === "invalid_ton_proof" ||
          data?.error === "ton_proof_payload_used" ||
          data?.error === "proof_address_mismatch";

        if (res.ok || !proofError || MOCKS_ENABLED) break;
      }

      if (!res.ok) {
        setCreateError(data?.error || data?.message || `HTTP ${res.status}`);
        setCreatedTx(null);
        return;
      }

      if (!MOCKS_ENABLED && proofAccount) {
        markSpent(proofPayload);
        markWalletAuthed(proofAccount.address, data?.auth_token);
      }

      setCreatedTx(data);

      const txRes = await fetch(
        `${API}/api/transactions?project_uid=${selectedProject.project_uid}`,
      );
      const txData = await txRes.json();
      setTransactions(txData.transactions || []);
    } catch (e) {
      console.error(e);
      setCreateError(String(e));
    } finally {
      setCreatingTx(false);
    }
  }

  async function updateProjectName() {
    setProjectActionError(null);

    if (!selectedProject?.project_uid) {
      setProjectActionError("No project selected");
      return;
    }

    const nextName = projectNameInput.trim();
    if (!nextName) {
      setProjectActionError("Project name is required");
      return;
    }

    const nextMinAmount = minAmountInput.trim();
    const nextMaxAmount = maxAmountInput.trim();

    if (
      nextMinAmount &&
      nextMaxAmount &&
      Number(nextMaxAmount) < Number(nextMinAmount)
    ) {
      setProjectActionError(
        "Max amount must be greater than or equal to min amount",
      );
      return;
    }

    setUpdatingProject(true);
    try {
      const updateData = { project_name: nextName };

      if (nextMinAmount) {
        updateData.min_amount = Number(nextMinAmount);
      }

      if (nextMaxAmount) {
        updateData.max_amount = Number(nextMaxAmount);
      }

      const res = await fetch(
        `${API}/api/projects/${selectedProject.project_uid}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.errors) {
          const firstKey = Object.keys(data.errors)[0];
          const firstMsg = firstKey ? data.errors[firstKey]?.[0] : null;
          setProjectActionError(
            firstMsg || data?.error || data?.message || `HTTP ${res.status}`,
          );
        } else {
          setProjectActionError(
            data?.error || data?.message || `HTTP ${res.status}`,
          );
        }
        return;
      }

      const updatedProject = data?.project ||
        data?.data || {
          ...selectedProject,
          project_name: nextName,
          min_amount: nextMinAmount
            ? Number(nextMinAmount)
            : selectedProject.min_amount,
          max_amount: nextMaxAmount
            ? Number(nextMaxAmount)
            : selectedProject.max_amount,
        };

      setProjects((prev) =>
        (prev || []).map((project) =>
          project.project_uid === selectedProject.project_uid
            ? { ...project, ...updatedProject }
            : project,
        ),
      );

      setSelectedProject((prev) =>
        prev ? { ...prev, ...updatedProject } : prev,
      );
      setSheetMode(null);
    } catch (e) {
      console.error(e);
      setProjectActionError(String(e));
    } finally {
      setUpdatingProject(false);
    }
  }

  async function deleteProject() {
    setProjectActionError(null);

    if (!selectedProject?.project_uid) {
      setProjectActionError("No project selected");
      return;
    }

    if (deleteConfirmInput.trim() !== selectedProject.project_name) {
      setProjectActionError(
        "To delete the project, enter the project name exactly",
      );
      return;
    }

    setDeletingProject(true);
    try {
      const res = await fetch(
        `${API}/api/projects/${selectedProject.project_uid}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setProjectActionError(
          data?.error || data?.message || `HTTP ${res.status}`,
        );
        return;
      }

      const remaining = (projects || []).filter(
        (project) => project.project_uid !== selectedProject.project_uid,
      );
      setProjects(remaining);

      if (remaining.length > 0) {
        setSelectedProject(remaining[0]);
      } else {
        setSelectedProject(null);
        setTransactions([]);
      }

      setSheetMode(null);
    } catch (e) {
      console.error(e);
      setProjectActionError(String(e));
    } finally {
      setDeletingProject(false);
    }
  }

  function handleProjectCreated(newProject) {
    const project = newProject?.project || newProject;

    if (!project) {
      setSheetMode(null);
      return;
    }

    setProjects((prev) => [project, ...prev]);
    setSelectedProject(project);
    setSheetMode(null);
  }

  const openProjectSettings = useCallback(
    (project) => {
      setSelectedProject(project);
      setProjectNameInput(project?.project_name ?? "");
      setMinAmountInput(project?.min_amount ?? "");
      setMaxAmountInput(project?.max_amount ?? "");
      setProjectActionError(null);
      setDeleteConfirmInput("");
      setSheetMode("projectSettings");
    },
    [setSelectedProject],
  );

  function copy(text) {
    navigator.clipboard.writeText(text || "");
  }

  return {
    wallet,

    projects,
    setProjects,
    networks,
    networksMap,
    selectedNetwork,
    selectedProject,
    setSelectedProject,

    transactions: liveTransactions,
    filteredTransactions,
    changedTransactionIds,
    loadingProjects,
    loadingTx,

    searchValue,
    setSearchValue,

    sheetMode,
    setSheetMode,

    callbackIds,
    setCallbackIds,
    sendingCallbacks,
    callbackError,
    sendCallbacks,

    title,
    setTitle,
    language,
    setLanguage,
    successUrl,
    setSuccessUrl,
    failedUrl,
    setFailedUrl,
    callbackUrl,
    setCallbackUrl,
    amountInput,
    setAmountInput,
    walletAddressInput,
    setWalletAddressInput,

    creatingTx,
    createError,
    createdTx,
    createTransaction,

    advancedOpen,
    setAdvancedOpen,

    projectNameInput,
    setProjectNameInput,
    minAmountInput,
    setMinAmountInput,
    maxAmountInput,
    setMaxAmountInput,
    projectActionError,
    updatingProject,
    deletingProject,
    deleteConfirmInput,
    setDeleteConfirmInput,

    updateProjectName,
    deleteProject,
    handleProjectCreated,
    openProjectSettings,

    copy,
  };
}
