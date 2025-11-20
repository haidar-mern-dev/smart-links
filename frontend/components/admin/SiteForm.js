"use client";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useDispatch, useSelector } from "react-redux";
import categories from "../../constants/categories";
import { generateDescription } from "../../redux/slices/aiSlice";
import {
  createSiteAsync,
  updateSiteAsync,
  clearCurrentSite,
} from "../../redux/slices/sitesSlice";
import { showError } from "../../lib/toast";

export default function SiteForm() {
  const dispatch = useDispatch();
  const currentSite = useSelector((state) => state.sites.currentSite);
  const aiLoading = useSelector((state) => state.ai.loading);
  const [formData, setFormData] = useState({
    siteUrl: "",
    title: "",
    coverImage: "",
    description: "",
    category: categories[0] || "Other",
  });

  useEffect(() => {
    if (currentSite) {
      setFormData({
        siteUrl: currentSite.site_url,
        title: currentSite.title,
        coverImage: currentSite.cover_image || "",
        description: currentSite.description || "",
        category: currentSite.category || categories[0],
      });
    }
  }, [currentSite]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async () => {
    if (!formData.title || !formData.category) {
      showError("Please enter title and select category first");
      return;
    }
    try {
      const result = await dispatch(
        generateDescription({
          title: formData.title,
          category: formData.category,
        })
      ).unwrap();
      setFormData((p) => ({ ...p, description: result?.description || "" }));
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.category) {
      showError("Title and category are required");
      return;
    }

    try {
      if (currentSite) {
        await dispatch(
          updateSiteAsync({ id: currentSite.id, data: formData })
        ).unwrap();
        dispatch(clearCurrentSite());
      } else {
        await dispatch(createSiteAsync(formData)).unwrap();
      }
      // reset form
      setFormData({
        siteUrl: "",
        title: "",
        coverImage: "",
        description: "",
        category: categories[0] || "Other",
      });
    } catch (err) {
      console.log(err);
    }
  };

  const handleCancel = () => {
    dispatch(clearCurrentSite());
    setFormData({
      siteUrl: "",
      title: "",
      coverImage: "",
      description: "",
      category: categories[0] || "Other",
    });
  };

  return (
    <FormSection>
      <SectionTitle>{currentSite ? "Edit Site" : "Add New Site"}</SectionTitle>

      <Form onSubmit={handleSubmit}>
        <FormRow>
          <FormGroup>
            <Label>Website URL *</Label>
            <Input
              type="text"
              name="siteUrl"
              value={formData.siteUrl}
              onChange={handleChange}
              placeholder="e.g., google.com or https://google.com"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Category *</Label>
            <Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label>Title *</Label>
          <Input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Google Search"
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Cover Image URL (optional)</Label>
          <Input
            type="text"
            name="coverImage"
            value={formData.coverImage}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </FormGroup>

        <FormGroup>
          <LabelWithButton>
            <Label>Description *</Label>
            <AIButton
              type="button"
              onClick={handleGenerate}
              disabled={aiLoading}
            >
              {aiLoading ? "🤖 Generating..." : "🤖 Ask AI for Description"}
            </AIButton>
          </LabelWithButton>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter site description or click 'Ask AI for Description'"
            rows="4"
            required
          />
        </FormGroup>

        <ButtonGroup>
          <SubmitButton type="submit">
            {currentSite ? "Update Site" : "Add Site"}
          </SubmitButton>
          {currentSite && (
            <CancelButton type="button" onClick={handleCancel}>
              Cancel Edit
            </CancelButton>
          )}
        </ButtonGroup>
      </Form>
    </FormSection>
  );
}

const FormSection = styled.section`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
  @media (max-width: 480px) {
    padding: 18px;
    margin-bottom: 24px;
  }
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 25px;
  @media (max-width: 480px) {
    font-size: 1.15rem;
    margin-bottom: 16px;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const LabelWithButton = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
  font-size: 1rem;
  @media (max-width: 480px) {
    font-size: 0.95rem;
    margin-bottom: 6px;
  }
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
  @media (max-width: 480px) {
    padding: 10px;
    font-size: 0.95rem;
  }
`;

const Select = styled.select`
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  background: white;
  @media (max-width: 480px) {
    padding: 10px;
    font-size: 0.95rem;
  }
`;

const Textarea = styled.textarea`
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
  @media (max-width: 480px) {
    padding: 10px;
    font-size: 0.95rem;
  }
`;

const AIButton = styled.button`
  padding: 8px 16px;
  background: #9b59b6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover:not(:disabled) {
    background: #8e44ad;
  }

  &:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
  }
  @media (max-width: 480px) {
    padding: 7px 12px;
    font-size: 0.88rem;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 10px;
  align-items: center;
  @media (max-width: 480px) {
    flex-direction: column;
    gap: 10px;
    margin-top: 8px;
  }
`;

const SubmitButton = styled.button`
  padding: 14px 30px;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover {
    background: #229954;
  }
  @media (max-width: 480px) {
    width: 100%;
    padding: 12px 18px;
    font-size: 0.98rem;
  }
`;

const CancelButton = styled.button`
  padding: 14px 30px;
  background: #95a5a6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;

  &:hover {
    background: #7f8c8d;
  }
  @media (max-width: 480px) {
    width: 100%;
    padding: 12px 18px;
    font-size: 0.98rem;
  }
`;
