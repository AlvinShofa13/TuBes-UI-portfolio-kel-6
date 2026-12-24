# Azriel Portfolio Assets

Local static assets used by `/anggota/azriel`:

- `photo.png` - Cutout portrait photo (recommended transparent PNG, ~800x1000px). Used in the Hero and Getting to Know Me sections (also the fallback when the backend/admin uploads a member photo).
- `photo-alt.png` - Alter-ego portrait revealed by the "Change Me" transformation.
- `cv.pdf` - Downloadable CV PDF file linked by the **Download CV** button in the Hero section.

Profile data, projects, experiences, and skills are loaded from the backend/database via `/api/members/azriel` (not from static frontend data). Project previews come from the database (`imageUrl` / `images`, e.g. uploaded through admin) and fall back to built-in illustrative mockups when no image is available.

> **Important:** Do NOT use real screenshots or real data for **SIDATA** (an internal Kemenkeu system). Use illustrative dummy data only if a preview image is uploaded.
