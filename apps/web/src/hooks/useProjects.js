"use client";

import { useEffect, useMemo, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export function useProjects(wallet) {
  const [projects, setProjects] = useState([]);
  const [networks, setNetworks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingNetworks, setLoadingNetworks] = useState(true);

  useEffect(() => {
    async function loadNetworks() {
      setLoadingNetworks(true);
      try {
        const res = await fetch(`${API}/api/networks`);
        const data = await res.json();
        setNetworks(Array.isArray(data.networks) ? data.networks : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingNetworks(false);
      }
    }

    loadNetworks();
  }, []);

  useEffect(() => {
    if (!wallet) return;

    let cancelled = false;

    async function loadProjects() {
      setLoadingProjects(true);
      try {
        const res = await fetch(`${API}/api/projects/wallet/${wallet}`);
        const data = await res.json();
        if (cancelled) return;
        const list = Array.isArray(data.projects) ? data.projects : [];

        setProjects(list);
        if (list.length) setSelectedProject(list[0]);
        else setSelectedProject(null);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoadingProjects(false);
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, [wallet]);

  const networksMap = useMemo(() => {
    const map = {};
    (networks || []).forEach((n) => {
      map[n.id] = n.name;
    });
    return map;
  }, [networks]);

  const selectedNetwork = useMemo(() => {
    if (!selectedProject?.network_id) return null;
    return (
      (networks || []).find((n) => n.id === selectedProject.network_id) || null
    );
  }, [selectedProject, networks]);

  return {
    projects,
    setProjects,
    networks,
    selectedProject,
    selectedNetwork,
    networksMap,
    loadingProjects,
    loadingNetworks,
    setSelectedProject,
  };
}
