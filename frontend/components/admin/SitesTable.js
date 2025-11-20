"use client";

import styled from "styled-components";
import { useDispatch } from "react-redux";
import { setCurrentSite, deleteSiteAsync } from "../../redux/slices/sitesSlice";

export default function SitesTable({ loading, filteredSites }) {
  const dispatch = useDispatch();

  const onEdit = (site) => {
    dispatch(setCurrentSite(site));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = (id) => {
    if (!confirm("Are you sure you want to delete this site?")) return;
    dispatch(deleteSiteAsync(id));
  };

  return (
    <TableWrapper>
      {loading ? (
        <LoadingText>Loading...</LoadingText>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Category</Th>
              <Th>Description</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredSites?.map((site) => (
              <tr key={site.id}>
                <Td data-label="Title">{site.title}</Td>
                <Td data-label="Category">
                  <CategoryBadge>{site.category}</CategoryBadge>
                </Td>
                <Td data-label="Description">
                  {site.description?.substring(0, 80) || ""}...
                </Td>
                <Td data-label="Actions">
                  <ButtonWraper>
                    <ActionButton onClick={() => onEdit(site)}>
                      Edit
                    </ActionButton>
                    <DeleteButton onClick={() => onDelete(site.id)}>
                      Delete
                    </DeleteButton>
                  </ButtonWraper>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!loading && filteredSites.length === 0 && (
        <EmptyState>No sites found.</EmptyState>
      )}
    </TableWrapper>
  );
}

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto; /* enable horizontal scrolling when needed */
`;

const LoadingText = styled.p`
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
`;

const EmptyState = styled.p`
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
`;

const Table = styled.table`
  width: 100%;
  min-width: 720px; /* allow horizontal scrolling on narrow viewports */
  border-collapse: collapse;
  overflow-x: auto;
  display: table;

  @media (max-width: 1024px) {
    font-size: 0.95rem;
  }

  @media (max-width: 720px) {
    /* For very small screens, let rows stack for easier reading */
    display: block;
    min-width: 100%;
    thead {
      display: none;
    }
  }
`;

const Th = styled.th`
  text-align: left;
  padding: 15px;
  background: #f8f9fa;
  color: #2c3e50;
  font-weight: 600;
  border-bottom: 2px solid #e0e0e0;
`;

const Td = styled.td`
  padding: 15px;
  border-bottom: 1px solid #e0e0e0;

  @media (max-width: 720px) {
    display: block;
    padding: 10px 12px;
    font-size: 0.95rem;
    position: relative;
    /* stacked layout: labels will appear above content (see ::before below) */
    padding-left: 12px;
  }

  @media (max-width: 480px) {
    padding-left: 14px;
  }

  /* show the column label for stacked layout */
  &::before {
    content: attr(data-label);
    position: absolute;
    left: 12px;
    top: 10px;
    font-weight: 600;
    color: #2c3e50;
    display: none;
  }

  @media (max-width: 720px) {
    &::before {
      /* show label above the content for stacked layout */
      display: block;
      position: static;
      margin-bottom: 6px;
      left: auto;
      top: auto;
      transform: none;
    }
  }
`;

const CategoryBadge = styled.span`
  display: inline-block;
  padding: 4px 10px;
  background: #e8f4f8;
  color: #3498db;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  @media (max-width: 480px) {
    padding: 3px 8px;
    font-size: 0.82rem;
  }
`;
const ButtonWraper = styled.div`
  display: flex;
  gap: 8px;
`;
const ActionButton = styled.button`
  padding: 6px 12px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover {
    background: #2980b9;
  }
  @media (max-width: 480px) {
    padding: 8px 10px;
    font-size: 0.9rem;
  }
`;

const DeleteButton = styled.button`
  padding: 6px 12px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover {
    background: #c0392b;
  }
  @media (max-width: 480px) {
    padding: 8px 10px;
    font-size: 0.9rem;
  }
`;
