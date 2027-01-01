"use client";

import { useEffect, useMemo, useState } from "react";
import { useTestnet } from "@/src/lib/environment";
import { useAppWallet } from "./useAppWallet";
import { useProjects } from "./useProjects";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export function useServicesPage() {
  const wallet = useAppWallet();
  const testnet = useTestnet();
  const {
    projects,
    selectedProject,
    setSelectedProject,
    loadingProjects,
    networksMap,
    selectedNetwork,
  } = useProjects(wallet);

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [sheetMode, setSheetMode] = useState(null);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [networkId, setNetworkId] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("");

  const [editingService, setEditingService] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  const [creatingService, setCreatingService] = useState(false);
  const [updatingService, setUpdatingService] = useState(false);
  const [deletingService, setDeletingService] = useState(false);
  const [error, setError] = useState(null);

  const servicesUrl = useMemo(() => {
    if (!wallet) return null;
    const projectParam = selectedProject
      ? `&project_id=${selectedProject.id}`
      : "";
    return `${API}/api/services?wallet_address=${wallet}${projectParam}&testnet=${testnet}`;
  }, [wallet, selectedProject, testnet]);

  // Load services from backend on mount or when project changes
  useEffect(() => {
    if (!servicesUrl) return;

    let cancelled = false;

    async function loadServices() {
      setLoadingServices(true);
      try {
        const res = await fetch(servicesUrl);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          console.error("Non-JSON response:", text);
          setError("Server returned non-JSON response");
          return;
        }

        const data = await res.json();
        if (cancelled) return;
        const list = data.services || [];
        setServices(list);
      } catch (e) {
        console.error("Failed to load services:", e);
        if (!cancelled) setError("Failed to load services");
      } finally {
        if (!cancelled) setLoadingServices(false);
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [servicesUrl]);

  const filteredServices = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return services;
    return services.filter((service) =>
      service.title?.toLowerCase().includes(q),
    );
  }, [searchValue, services]);

  // Reset form when opening create mode
  useEffect(() => {
    if (sheetMode === "add") {
      setTitle("");
      setPrice("");
      setNetworkId("");
      setCurrencySymbol("");
      setError(null);
    }
  }, [sheetMode]);

  // Populate form when editing
  useEffect(() => {
    if (sheetMode === "edit" && editingService) {
      setTitle(editingService.title || "");
      setPrice(editingService.price || "");
      setNetworkId(editingService.network_id?.toString() || "");
      setCurrencySymbol(editingService.currency_symbol || "");
      setError(null);
    }
  }, [sheetMode, editingService]);

  async function createService() {
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!price.trim()) {
      setError("Price is required");
      return;
    }

    if (!networkId) {
      setError("Network is required");
      return;
    }

    if (!currencySymbol) {
      setError("Currency is required");
      return;
    }

    if (!wallet) {
      setError("Wallet not connected");
      return;
    }

    if (!selectedProject) {
      setError("Project is required");
      return;
    }

    setCreatingService(true);

    try {
      const res = await fetch(`${API}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          price: price.trim(),
          currency_symbol: currencySymbol,
          network_id: Number(networkId),
          wallet_address: wallet,
          project_id: selectedProject.id,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        setError("Server returned non-JSON response");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || data?.message || `HTTP ${res.status}`);
        return;
      }

      // Reload services list
      const servicesRes = await fetch(servicesUrl);
      const servicesData = await servicesRes.json();
      setServices(servicesData.services || []);

      setSheetMode(null);
      setTitle("");
      setPrice("");
      setNetworkId("");
      setCurrencySymbol("");
    } catch (e) {
      setError(String(e));
    } finally {
      setCreatingService(false);
    }
  }

  async function updateService() {
    setError(null);

    if (!editingService?.service_uid) {
      setError("No service selected for editing");
      return;
    }

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!price.trim()) {
      setError("Price is required");
      return;
    }

    setUpdatingService(true);

    try {
      const updateData = {
        title: title.trim(),
        price: price.trim(),
      };

      if (networkId) {
        updateData.network_id = Number(networkId);
      }

      if (currencySymbol) {
        updateData.currency_symbol = currencySymbol;
      }

      const res = await fetch(
        `${API}/api/services/${editingService.service_uid}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        },
      );

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        setError("Server returned non-JSON response");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || data?.message || `HTTP ${res.status}`);
        return;
      }

      // Reload services list
      const servicesRes = await fetch(servicesUrl);
      const servicesData = await servicesRes.json();
      setServices(servicesData.services || []);

      setSheetMode(null);
      setEditingService(null);
      setTitle("");
      setPrice("");
      setNetworkId("");
      setCurrencySymbol("");
    } catch (e) {
      setError(String(e));
    } finally {
      setUpdatingService(false);
    }
  }

  async function deleteService(serviceUid) {
    setDeletingService(true);

    try {
      const res = await fetch(`${API}/api/services/${serviceUid}`, {
        method: "DELETE",
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        setError("Server returned non-JSON response");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || data?.message || `HTTP ${res.status}`);
        return;
      }

      // Reload services list
      const servicesRes = await fetch(servicesUrl);
      const servicesData = await servicesRes.json();
      setServices(servicesData.services || []);
    } catch (e) {
      setError(String(e));
    } finally {
      setDeletingService(false);
    }
  }

  async function duplicateService(serviceUid) {
    try {
      const serviceToDuplicate = services.find(
        (s) => s.service_uid === serviceUid,
      );
      if (!serviceToDuplicate) return;

      const res = await fetch(`${API}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: `${serviceToDuplicate.title} (Copy)`,
          price: serviceToDuplicate.price,
          currency_symbol: serviceToDuplicate.currency_symbol,
          network_id: serviceToDuplicate.network_id,
          wallet_address: wallet,
          project_id: selectedProject?.id,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        setError("Server returned non-JSON response");
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || data?.message || `HTTP ${res.status}`);
        return;
      }

      // Reload services list
      const servicesRes = await fetch(servicesUrl);
      const servicesData = await servicesRes.json();
      setServices(servicesData.services || []);
    } catch (e) {
      setError(String(e));
    }
  }

  async function selectService(service) {
    setSelectedService(service);

    // Load transactions from backend
    try {
      const res = await fetch(
        `${API}/api/services/${service.service_uid}/transactions`,
      );
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setSelectedService((prev) => ({
          ...prev,
          transactions: data.transactions || [],
        }));

        // Also update the services list with the loaded transactions
        setServices((prev) =>
          (prev || []).map((s) =>
            s.service_uid === service.service_uid
              ? { ...s, transactions: data.transactions || [] }
              : s,
          ),
        );
      } else {
        console.error("Failed to load transactions:", data?.error);
      }
    } catch (e) {
      console.error("Failed to load transactions:", e);
    }
  }

  async function createServiceTransaction(walletAddress) {
    if (!selectedService?.service_uid) return;
    if (!selectedProject) {
      console.error("No project selected");
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/services/${selectedService.service_uid}/transactions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            wallet_address: walletAddress,
            project_id: selectedProject.id,
          }),
        },
      );

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || data?.message || `HTTP ${res.status}`);
      }

      // Reload transactions for this service
      const transactionsRes = await fetch(
        `${API}/api/services/${selectedService.service_uid}/transactions`,
      );
      const transactionsData = await transactionsRes.json();

      if (transactionsRes.ok) {
        const newTransactions = transactionsData.transactions || [];

        setServices((prev) =>
          (prev || []).map((service) =>
            service.service_uid === selectedService.service_uid
              ? {
                  ...service,
                  transactions: newTransactions,
                }
              : service,
          ),
        );

        setSelectedService((prev) => ({
          ...prev,
          transactions: newTransactions,
        }));
      }
    } catch (e) {
      console.error("Failed to create transaction:", e);
      throw e;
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

  return {
    services,
    loadingServices,

    projects,
    selectedProject,
    setSelectedProject,
    loadingProjects,
    networksMap,
    selectedNetwork,

    wallet,

    searchValue,
    setSearchValue,

    sheetMode,
    setSheetMode,

    title,
    setTitle,
    price,
    setPrice,
    networkId,
    setNetworkId,
    currencySymbol,
    setCurrencySymbol,

    editingService,
    setEditingService,
    selectedService,
    setSelectedService,

    createService,
    updateService,
    deleteService,
    duplicateService,
    selectService,
    createServiceTransaction,
    handleProjectCreated,

    creatingService,
    updatingService,
    deletingService,

    error,
    setError,

    filteredServices,
  };
}
