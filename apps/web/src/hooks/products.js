"use client";

import { useEffect, useMemo, useState } from "react";
import { useTestnet } from "@/src/lib/environment";
import { useAppWallet } from "./useAppWallet";
import { useProjects } from "./useProjects";

export function useProductsPage() {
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

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [sheetMode, setSheetMode] = useState(null);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [networkId, setNetworkId] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("");

  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [creatingProduct, setCreatingProduct] = useState(false);
  const [updatingProduct, setUpdatingProduct] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [error, setError] = useState(null);

  const productsUrl = useMemo(() => {
    if (!wallet) return null;
    const projectParam = selectedProject
      ? `&project_id=${selectedProject.id}`
      : "";
    return `/api/products?wallet_address=${wallet}${projectParam}&testnet=${testnet}`;
  }, [wallet, selectedProject, testnet]);

  // Load products from backend on mount or when project changes
  useEffect(() => {
    if (!productsUrl) return;

    let cancelled = false;

    async function loadProducts() {
      setLoadingProducts(true);
      try {
        const res = await fetch(productsUrl);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          console.error("Non-JSON response:", text);
          setError("Server returned non-JSON response");
          return;
        }

        const data = await res.json();
        if (cancelled) return;
        const list = data.products || [];
        setProducts(list);
      } catch (e) {
        console.error("Failed to load products:", e);
        if (!cancelled) setError("Failed to load products");
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [productsUrl]);

  const filteredProducts = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) =>
      product.title?.toLowerCase().includes(q),
    );
  }, [searchValue, products]);

  // Reset form when opening create mode
  useEffect(() => {
    if (sheetMode === "add") {
      setTitle("");
      setPrice("");
      setQuantity("");
      setNetworkId("");
      setCurrencySymbol("");
      setError(null);
    }
  }, [sheetMode]);

  // Populate form when editing
  useEffect(() => {
    if (sheetMode === "edit" && editingProduct) {
      setTitle(editingProduct.title || "");
      setPrice(editingProduct.price || "");
      setQuantity(editingProduct.quantity?.toString() || "");
      setNetworkId(editingProduct.network_id?.toString() || "");
      setCurrencySymbol(editingProduct.currency_symbol || "");
      setError(null);
    }
  }, [sheetMode, editingProduct]);

  async function createProduct() {
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!price.trim()) {
      setError("Price is required");
      return;
    }

    if (!quantity.trim()) {
      setError("Quantity is required");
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

    setCreatingProduct(true);

    try {
      const res = await fetch(`/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          price: price.trim(),
          quantity: Number(quantity.trim()),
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

      // Reload products list
      const productsRes = await fetch(productsUrl);
      const productsData = await productsRes.json();
      setProducts(productsData.products || []);

      setSheetMode(null);
      setTitle("");
      setPrice("");
      setQuantity("");
      setNetworkId("");
      setCurrencySymbol("");
    } catch (e) {
      setError(String(e));
    } finally {
      setCreatingProduct(false);
    }
  }

  async function updateProduct() {
    setError(null);

    if (!editingProduct?.product_uid) {
      setError("No product selected for editing");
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

    if (!quantity.trim()) {
      setError("Quantity is required");
      return;
    }

    setUpdatingProduct(true);

    try {
      const updateData = {
        title: title.trim(),
        price: price.trim(),
        quantity: Number(quantity.trim()),
      };

      if (networkId) {
        updateData.network_id = Number(networkId);
      }

      if (currencySymbol) {
        updateData.currency_symbol = currencySymbol;
      }

      const res = await fetch(`/api/products/${editingProduct.product_uid}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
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

      // Reload products list
      const productsRes = await fetch(productsUrl);
      const productsData = await productsRes.json();
      setProducts(productsData.products || []);

      setSheetMode(null);
      setEditingProduct(null);
      setTitle("");
      setPrice("");
      setQuantity("");
      setNetworkId("");
      setCurrencySymbol("");
    } catch (e) {
      setError(String(e));
    } finally {
      setUpdatingProduct(false);
    }
  }

  async function deleteProduct(productUid) {
    setDeletingProduct(true);

    try {
      const res = await fetch(`/api/products/${productUid}`, {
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

      // Reload products list
      const productsRes = await fetch(productsUrl);
      const productsData = await productsRes.json();
      setProducts(productsData.products || []);
    } catch (e) {
      setError(String(e));
    } finally {
      setDeletingProduct(false);
    }
  }

  async function duplicateProduct(productUid) {
    try {
      const productToDuplicate = products.find(
        (p) => p.product_uid === productUid,
      );
      if (!productToDuplicate) return;

      const res = await fetch(`/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: `${productToDuplicate.title} (Copy)`,
          price: productToDuplicate.price,
          quantity: productToDuplicate.quantity,
          currency_symbol: productToDuplicate.currency_symbol,
          network_id: productToDuplicate.network_id,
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

      // Reload products list
      const productsRes = await fetch(productsUrl);
      const productsData = await productsRes.json();
      setProducts(productsData.products || []);
    } catch (e) {
      setError(String(e));
    }
  }

  async function selectProduct(product) {
    setSelectedProduct(product);

    // Load transactions from backend
    try {
      const res = await fetch(
        `/api/products/${product.product_uid}/transactions`,
      );
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setSelectedProduct((prev) => ({
          ...prev,
          transactions: data.transactions || [],
        }));

        // Also update the products list with the loaded transactions
        setProducts((prev) =>
          (prev || []).map((p) =>
            p.product_uid === product.product_uid
              ? { ...p, transactions: data.transactions || [] }
              : p,
          ),
        );
      } else {
        console.error("Failed to load transactions:", data?.error);
      }
    } catch (e) {
      console.error("Failed to load transactions:", e);
    }
  }

  async function createProductTransaction(walletAddress) {
    if (!selectedProduct?.product_uid) return;
    if (!selectedProject) {
      console.error("No project selected");
      return;
    }

    try {
      const res = await fetch(
        `/api/products/${selectedProduct.product_uid}/transactions`,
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

      // Reload transactions for this product
      const transactionsRes = await fetch(
        `/api/products/${selectedProduct.product_uid}/transactions`,
      );
      const transactionsData = await transactionsRes.json();

      if (transactionsRes.ok) {
        const newTransactions = transactionsData.transactions || [];

        setProducts((prev) =>
          (prev || []).map((product) =>
            product.product_uid === selectedProduct.product_uid
              ? {
                  ...product,
                  transactions: newTransactions,
                }
              : product,
          ),
        );

        setSelectedProduct((prev) => ({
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
    products,
    loadingProducts,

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
    quantity,
    setQuantity,
    networkId,
    setNetworkId,
    currencySymbol,
    setCurrencySymbol,

    editingProduct,
    setEditingProduct,
    selectedProduct,
    setSelectedProduct,

    createProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    selectProduct,
    createProductTransaction,
    handleProjectCreated,

    creatingProduct,
    updatingProduct,
    deletingProduct,

    error,
    setError,

    filteredProducts,
  };
}
