import pool from "../config/database.js";

// URL validation regex
const urlRegex =
  /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;

export async function getSites(req, res) {
  try {
    const { category, search } = req.query;
    let query = "SELECT * FROM sites";
    const params = [];
    const conditions = [];

    if (category) {
      conditions.push(`category = $${params.length + 1}`);
      params.push(category);
    }

    if (search) {
      conditions.push(
        `(title ILIKE $${params.length + 1} OR site_url ILIKE $${
          params.length + 1
        })`
      );
      params.push(`%${search}%`);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error("Get sites error:", error);
    res.status(500).json({ error: "Server error fetching sites" });
  }
}

export async function getSiteById(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM sites WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Site not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get site error:", error);
    res.status(500).json({ error: "Server error fetching site" });
  }
}

export async function createSite(req, res) {
  try {
    const { siteUrl, title, coverImage, description, category } = req.body;

    // Validation
    if (!siteUrl || !title || !description || !category) {
      return res.status(400).json({
        error: "Site URL, title, description, and category are required",
      });
    }

    if (!urlRegex.test(siteUrl)) {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    // Insert site
    const result = await pool.query(
      "INSERT INTO sites (site_url, title, cover_image, description, category) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [siteUrl, title, coverImage || null, description, category]
    );

    res.status(201).json({
      message: "Site created successfully",
      site: result.rows[0],
    });
  } catch (error) {
    console.error("Create site error:", error);
    res.status(500).json({ error: "Server error creating site" });
  }
}

export async function updateSite(req, res) {
  try {
    const { id } = req.params;
    const { siteUrl, title, coverImage, description, category } = req.body;

    // Check if site exists
    const siteExists = await pool.query("SELECT * FROM sites WHERE id = $1", [
      id,
    ]);
    if (siteExists.rows.length === 0) {
      return res.status(404).json({ error: "Site not found" });
    }

    // Validation
    if (!siteUrl || !title || !description || !category) {
      return res.status(400).json({
        error: "Site URL, title, description, and category are required",
      });
    }

    if (!urlRegex.test(siteUrl)) {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    // Update site
    const result = await pool.query(
      "UPDATE sites SET site_url = $1, title = $2, cover_image = $3, description = $4, category = $5 WHERE id = $6 RETURNING *",
      [siteUrl, title, coverImage || null, description, category, id]
    );

    res.json({
      message: "Site updated successfully",
      site: result.rows[0],
    });
  } catch (error) {
    console.error("Update site error:", error);
    res.status(500).json({ error: "Server error updating site" });
  }
}

export async function deleteSite(req, res) {
  try {
    const { id } = req.params;

    // Check if site exists
    const siteExists = await pool.query("SELECT * FROM sites WHERE id = $1", [
      id,
    ]);
    if (siteExists.rows.length === 0) {
      return res.status(404).json({ error: "Site not found" });
    }

    // Delete site
    await pool.query("DELETE FROM sites WHERE id = $1", [id]);

    res.json({ message: "Site deleted successfully" });
  } catch (error) {
    console.error("Delete site error:", error);
    res.status(500).json({ error: "Server error deleting site" });
  }
}
