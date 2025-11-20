"use client";

import React, { useState, useMemo, useCallback } from "react";
import styled from "styled-components";

function SitesGridClient({ sites = [], categories = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Ensure 'All' is present and categories are unique
  const categoriesWithAll = useMemo(
    () => ["All", ...Array.from(new Set(categories || []))],
    [categories]
  );

  const filteredSites = useMemo(() => {
    if (selectedCategory === "All") return sites;
    return (sites || []).filter((site) => site.category === selectedCategory);
  }, [sites, selectedCategory]);

  const formatUrl = useCallback((url) => {
    if (!url) return "#";
    return url.startsWith("http") ? url : `https://${url}`;
  }, []);

  const onSelectCategory = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  return (
    <Container>
      <Header>
        <Title>Smart Links Directory</Title>
        <Subtitle>Discover curated websites across various categories</Subtitle>
      </Header>

      <FilterSection>
        <FilterLabel>Filter by category:</FilterLabel>
        <FilterButtons>
          {categoriesWithAll.map((category) => (
            <FilterButton
              key={category}
              type="button"
              $active={selectedCategory === category}
              aria-pressed={selectedCategory === category}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </FilterButton>
          ))}
        </FilterButtons>
      </FilterSection>

      <SitesGrid>
        {filteredSites.length === 0 ? (
          <EmptyState>No sites found in this category.</EmptyState>
        ) : (
          filteredSites.map((site) => (
            <SiteCard
              key={site.id ?? site._id}
              href={formatUrl(site.site_url)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.cover_image && (
                <CoverImage src={site.cover_image} alt={site.title} />
              )}
              <CardContent>
                <CategoryBadge>{site.category}</CategoryBadge>
                <SiteTitle>{site.title}</SiteTitle>
                <SiteDescription>{site.description}</SiteDescription>
                <SiteUrl>{site.site_url}</SiteUrl>
              </CardContent>
            </SiteCard>
          ))
        )}
      </SitesGrid>
    </Container>
  );
}

export default React.memo(SitesGridClient);

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;

  @media (max-width: 768px) {
    padding: 28px 16px;
  }

  @media (max-width: 480px) {
    padding: 20px 12px;
  }
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: 50px;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 10px;

  @media (max-width: 768px) {
    font-size: 1.9rem;
  }

  @media (max-width: 480px) {
    font-size: 1.5rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: #7f8c8d;

  @media (max-width: 480px) {
    font-size: 0.95rem;
  }
`;

const FilterSection = styled.div`
  margin-bottom: 40px;
`;

const FilterLabel = styled.p`
  font-weight: 600;
  margin-bottom: 15px;
  color: #2c3e50;
`;

const FilterButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  @media (max-width: 480px) {
    gap: 8px;
  }
`;

const FilterButton = styled.button`
  padding: 8px 20px;
  border: 2px solid ${(props) => (props.$active ? "#3498db" : "#ddd")};
  background: ${(props) => (props.$active ? "#3498db" : "white")};
  color: ${(props) => (props.$active ? "white" : "#555")};
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #3498db;
    background: ${(props) => (props.$active ? "#2980b9" : "#f0f8ff")};
  }

  @media (max-width: 768px) {
    padding: 7px 14px;
    font-size: 0.85rem;
  }

  @media (max-width: 480px) {
    padding: 6px 10px;
    font-size: 0.8rem;
    border-radius: 16px;
  }
`;

const EmptyState = styled.p`
  text-align: center;
  font-size: 1.1rem;
  color: #7f8c8d;
  margin: 50px 0;
`;

const SitesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 25px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 18px;
  }
`;

const SiteCard = styled.a`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  text-decoration: none;
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  }

  @media (max-width: 768px) {
    border-radius: 10px;
  }

  @media (max-width: 480px) {
    border-radius: 8px;
  }
`;

const CoverImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;

  @media (max-width: 768px) {
    height: 160px;
  }

  @media (max-width: 480px) {
    height: 120px;
  }
`;

const CardContent = styled.div`
  padding: 20px;

  @media (max-width: 768px) {
    padding: 14px;
  }

  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const CategoryBadge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  background: #e8f4f8;
  color: #3498db;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 12px;

  @media (max-width: 480px) {
    padding: 3px 10px;
    font-size: 0.75rem;
    border-radius: 10px;
    margin-bottom: 10px;
  }
`;

const SiteTitle = styled.h3`
  font-size: 1.3rem;
  color: #2c3e50;
  margin-bottom: 10px;

  @media (max-width: 768px) {
    font-size: 1.15rem;
  }

  @media (max-width: 480px) {
    font-size: 1rem;
    margin-bottom: 8px;
  }
`;

const SiteDescription = styled.p`
  font-size: 0.95rem;
  color: #555;
  line-height: 1.6;
  margin-bottom: 15px;

  @media (max-width: 768px) {
    font-size: 0.9rem;
    margin-bottom: 12px;
  }

  @media (max-width: 480px) {
    font-size: 0.85rem;
    margin-bottom: 10px;
    line-height: 1.5;
  }
`;

const SiteUrl = styled.p`
  font-size: 0.85rem;
  color: #3498db;
  font-weight: 500;

  @media (max-width: 480px) {
    font-size: 0.8rem;
  }
`;
