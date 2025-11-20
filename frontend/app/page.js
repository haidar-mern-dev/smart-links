import categories from "../constants/categories";
import SitesGridClient from "../components/SitesGridClient";
import { sitesAPI } from "../services/api";

export default async function HomePage() {
  let sites = [];
  try {
    const resp = await sitesAPI.getAll();
    if (resp.data) {
      sites = resp.data;
    } else {
      console.error("Failed to fetch sites server-side", resp.status);
    }
  } catch (err) {
    console.error("Error fetching sites server-side", err);
  }

  return <SitesGridClient sites={sites} categories={categories} />;
}
