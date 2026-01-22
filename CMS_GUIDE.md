# CMS System Guide

## Overview
Your CMS (Content Management System) is now fully functional and simplified with a single dropdown menu in the admin sidebar. All frontend content, including site settings, logos, sections, menus, and SEO can be managed from the admin panel.

## Admin Access

### CMS Menu Location
In the admin sidebar, you'll find a **"CMS"** menu item with a globe icon (🌐). Click it to expand and see:

1. **Site Settings** - Logo, favicon, site title, contact info, social media
2. **Sections** - Homepage and other page content sections
3. **Menus** - Navigation menus (header, footer, etc.)
4. **FAQs** - Frequently asked questions
5. **SEO** - Search engine optimization settings

---

## 1. Site Settings

**Route:** `/dashboard/cms/settings`

### Available Settings Groups:

#### **Site** (Logo, Branding)
- `site_name` - Your website name (e.g., "California Wines Kenya")
- `site_tagline` - Tagline/slogan
- `site_logo` - Main logo (used in header)
- `site_logo_white` - White version of logo (for dark backgrounds)
- `site_favicon` - Browser tab icon (.ico, .png, or .svg)

#### **Contact** (Contact Information)
- `contact_phone` - Primary phone number
- `contact_phone_secondary` - Secondary phone
- `contact_whatsapp` - WhatsApp number
- `contact_email` - Contact email
- `contact_address` - Short address
- `contact_address_full` - Full address with details

#### **Social** (Social Media Links)
- `social_facebook` - Facebook page URL
- `social_instagram` - Instagram profile URL
- `social_twitter` - Twitter/X profile URL
- `social_pinterest` - Pinterest profile URL
- `social_linkedin` - LinkedIn profile URL
- `social_youtube` - YouTube channel URL

#### **SEO** (Default SEO Settings)
- `seo_default_title` - Default page title
- `seo_default_description` - Default meta description
- `seo_default_keywords` - Default keywords
- `seo_default_og_image` - Default Open Graph image
- `seo_default_robots` - Default robots meta tag

#### **Footer** (Footer Content)
- `footer_description` - Footer description text
- `footer_copyright` - Copyright text

### How to Update Settings:
1. Go to **CMS > Site Settings**
2. Select the tab for the group you want to edit (Site, Contact, Social, SEO, Footer)
3. Update the values
4. For images (logo, favicon), click the upload button
5. Click **"Save Settings"** button

---

## 2. Sections Management

**Route:** `/dashboard/cms/sections`

Sections are content blocks displayed on your frontend pages (Home, About, Contact, Wine Lounge).

### Section Properties:
- **Key** - Unique identifier (e.g., `hero`, `about_us`, `features`)
- **Name** - Display name for admin reference
- **Page** - Which page this section appears on
- **Title** - Section heading
- **Subtitle** - Section subheading
- **Description** - Section description text
- **Content** - Main content (supports HTML)
- **Image** - Section image
- **Background Image** - Background image for the section
- **CTA Buttons** - Call-to-action buttons (JSON array)
- **Settings** - Additional settings (JSON)
- **Active** - Enable/disable the section
- **Sort Order** - Display order on the page

### Managing Sections:
1. Go to **CMS > Sections**
2. Select the page (Home, About, Contact, Wine Lounge)
3. Click on a section to edit
4. Update content, images, or settings
5. **Important:** Only update **content and images**, NOT the design/layout
6. Click **"Save"**

### Frontend Integration:
Sections are automatically available in your frontend pages via the `cms` prop:
```typescript
const { cms } = usePage().props;
const heroSection = cms.sections.hero;
```

---

## 3. Menus Management

**Route:** `/dashboard/cms/menus`

Manage navigation menus for header, footer, and other locations.

### Menu Locations:
- `header` - Main header navigation
- `footer` - Footer navigation
- `footer_secondary` - Secondary footer links

### Menu Item Properties:
- **Label** - Display text
- **URL** - Link destination
- **Type** - Internal page, custom URL, or category
- **Icon** - Optional icon
- **Open in New Tab** - Whether to open in new window
- **Parent** - For dropdown/nested menus
- **Sort Order** - Display order

---

## 4. FAQs Management

**Route:** `/dashboard/cms/faqs`

Manage frequently asked questions displayed on your website.

### FAQ Properties:
- **Question** - The question text
- **Answer** - The answer (supports HTML)
- **Category** - Group FAQs by category
- **Active** - Show/hide the FAQ
- **Sort Order** - Display order

---

## 5. SEO Management

**Route:** `/dashboard/cms/seo`

Manage page-specific SEO settings. Each page can have custom:
- Meta title
- Meta description
- Meta keywords
- Canonical URL
- Open Graph tags (for social media sharing)
- Twitter Card tags
- Robots meta tag

---

## How CMS Data Reaches Frontend

### Automatic Integration:
All CMS data is automatically available in your frontend pages through Inertia.js props:

```typescript
import { usePage } from '@inertiajs/react';

function MyComponent() {
    const { cms } = usePage().props;
    
    // Access settings
    const siteName = cms.settings.site_name;
    const logo = cms.settings.site_logo;
    const phone = cms.settings.contact_phone;
    
    // Access sections
    const heroSection = cms.sections.hero;
    
    // Access menus
    const headerMenu = cms.menus.header;
    
    // Access FAQs
    const faqs = cms.faqs;
    
    return (
        <div>
            <h1>{siteName}</h1>
            <img src={logo} alt={siteName} />
        </div>
    );
}
```

### Caching:
CMS data is cached for 1 hour to improve performance. The cache is automatically cleared when you update any CMS content.

---

## Running the Seeder

To populate default CMS settings, run:

```bash
php artisan db:seed --class=CmsSettingsSeeder
```

Or seed everything:

```bash
php artisan db:seed
```

---

## Important Notes

### ✅ What You CAN Do:
- Update all text content (titles, descriptions, etc.)
- Upload and change images (logos, section images, backgrounds)
- Update contact information and social media links
- Manage SEO settings
- Enable/disable sections
- Reorder sections and menu items
- Add/edit/delete FAQs

### ❌ What You SHOULD NOT Do:
- **Do NOT change section layouts or design** - Only update content
- **Do NOT modify section keys** - These are used in the code
- **Do NOT delete core sections** - They may be required by the frontend
- **Do NOT change section types** - This may break the frontend

### Design Changes:
If you need design changes (colors, layouts, fonts, etc.), those must be done in the frontend code files, not through the CMS.

---

## Troubleshooting

### Settings Not Showing:
1. Make sure you've run the seeder: `php artisan db:seed --class=CmsSettingsSeeder`
2. Check database connection
3. Clear cache: `php artisan cache:clear`

### Images Not Uploading:
1. Check storage permissions: `php artisan storage:link`
2. Verify `storage/app/public` directory exists
3. Check file size limits in `php.ini`

### Changes Not Appearing:
1. Clear CMS cache (happens automatically on save)
2. Hard refresh browser (Ctrl+F5 or Cmd+Shift+R)
3. Check if section is marked as "Active"

---

## File Structure

```
app/
├── Http/Controllers/Cms/
│   ├── SettingController.php    # Site settings management
│   ├── SectionController.php    # Sections management
│   ├── MenuController.php        # Menus management
│   ├── FaqController.php         # FAQs management
│   └── SeoController.php         # SEO management
├── Models/Cms/
│   ├── Setting.php               # Settings model
│   ├── Section.php               # Sections model
│   ├── Menu.php                  # Menus model
│   └── Faq.php                   # FAQs model
└── Services/
    └── CmsService.php            # CMS data service

database/seeders/
└── CmsSettingsSeeder.php         # Default settings seeder

resources/js/
├── pages/dashboard/cms/
│   ├── settings/index.tsx        # Settings UI
│   ├── sections/index.tsx        # Sections UI
│   ├── menus/index.tsx           # Menus UI
│   ├── faqs/index.tsx            # FAQs UI
│   └── seo/index.tsx             # SEO UI
└── components/
    ├── app-sidebar.tsx           # Admin sidebar with CMS menu
    └── nav-main.tsx              # Navigation with dropdown support
```

---

## Summary

Your CMS system is now:
- ✅ **Simplified** - Single "CMS" menu with dropdown
- ✅ **Fully Functional** - All features working
- ✅ **User-Friendly** - Easy to understand and use
- ✅ **Integrated** - Automatically available in frontend
- ✅ **Cached** - Fast performance
- ✅ **Flexible** - Easy to extend

You can now manage your entire website content from the admin panel without touching code!
