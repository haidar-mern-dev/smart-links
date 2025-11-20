"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import { fetchSites } from "../../../redux/slices/sitesSlice";
import { logout } from "../../../redux/slices/authSlice";
import "../../../lib/toast";
import categories from "../../../constants/categories";
import FilterBar from "../../../components/admin/FilterBar";
import SitesTable from "../../../components/admin/SitesTable";
import SiteForm from "../../../components/admin/SiteForm";

export default function AdminDashboard() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { sites, loading } = useSelector((state) => state.sites);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    dispatch(fetchSites());
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    dispatch(logout());
    router.push("/login");
  }, [dispatch, router]);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  const onSetSearchTerm = useCallback((value) => setSearchTerm(value), []);
  const onSetFilterCategory = useCallback(
    (value) => setFilterCategory(value),
    []
  );

  const categoriesWithAll = useMemo(
    () => ["All", ...Array.from(new Set(categories || []))],
    [categories]
  );

  const filteredSites = useMemo(() => {
    if (!sites || sites.length === 0) return [];
    const lowerSearch = (debouncedSearchTerm || "").toLowerCase();
    return sites.filter((site) => {
      const matchesSearch =
        (site?.title || "").toLowerCase().includes(lowerSearch) ||
        (site?.site_url || "").toLowerCase().includes(lowerSearch);
      const matchesCategory =
        filterCategory === "All" || site.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [sites, debouncedSearchTerm, filterCategory]);

  return (
    <Container>
      <Header>
        <HeaderTitle>Admin Dashboard</HeaderTitle>
        <LogoutButton type="button" aria-label="Logout" onClick={handleLogout}>
          Logout
        </LogoutButton>
      </Header>
      <SiteForm />

      <TableSection>
        <SectionTitle>Manage Sites</SectionTitle>
        <FilterBar
          searchTerm={searchTerm}
          setSearchTerm={onSetSearchTerm}
          filterCategory={filterCategory}
          setFilterCategory={onSetFilterCategory}
          categories={categoriesWithAll}
        />

        <SitesTable loading={loading} filteredSites={filteredSites} />
      </TableSection>
    </Container>
  );
}
const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;

  @media (max-width: 1024px) {
    padding: 18px;
    max-width: 1000px;
  }

  @media (max-width: 768px) {
    padding: 16px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 16px;
    margin-bottom: 24px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const HeaderTitle = styled.h1`
  font-size: 2rem;
  color: #2c3e50;
  margin: 0;

  @media (max-width: 1024px) {
    font-size: 1.75rem;
  }

  @media (max-width: 768px) {
    font-size: 1.4rem;
  }

  @media (max-width: 480px) {
    font-size: 1.2rem;
  }
`;

const LogoutButton = styled.button`
  padding: 10px 20px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  transition: background 0.3s ease;
  cursor: pointer;

  &:hover {
    background: #c0392b;
  }

  /* keep it aligned to the right in row layout */
  margin-left: 0;

  @media (min-width: 769px) {
    margin-left: 16px;
  }

  /* on small screens make the button full width to match stacked header */
  @media (max-width: 768px) {
    width: 100%;
    padding: 12px;
    font-size: 0.95rem;
    border-radius: 8px;
  }

  @media (max-width: 480px) {
    padding: 10px;
    font-size: 0.9rem;
  }
`;

const TableSection = styled.section`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  @media (max-width: 1024px) {
    padding: 24px;
  }

  @media (max-width: 768px) {
    padding: 18px;
  }

  /* allow inner tables/lists to scroll horizontally on very small screens */
  & > * {
    width: 100%;
    overflow-x: auto;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 25px;

  @media (max-width: 1024px) {
    font-size: 1.35rem;
    margin-bottom: 20px;
  }

  @media (max-width: 768px) {
    font-size: 1.1rem;
    margin-bottom: 16px;
  }

  @media (max-width: 480px) {
    font-size: 1rem;
    margin-bottom: 12px;
  }
`;
