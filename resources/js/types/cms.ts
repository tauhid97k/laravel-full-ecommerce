export interface CmsButton {
    label: string;
    url: string;
    icon?: string;
    style?: string;
}

export interface CmsSection {
    key: string;
    name: string;
    title?: string;
    subtitle?: string;
    description?: string;
    content?: unknown;
    image?: string;
    background_image?: string;
    cta_buttons?: CmsButton[];
    settings?: Record<string, unknown>;
}

export interface CmsSections {
    hero?: CmsSection;
    features?: CmsSection;
    wine_lounge?: CmsSection;
    our_story?: CmsSection;
    [key: string]: CmsSection | undefined;
}

export interface CmsSettings {
    site_name?: string;
    site_tagline?: string;
    site_logo?: string;
    site_logo_white?: string;
    site_favicon?: string;
    contact_phone?: string;
    contact_email?: string;
    contact_address?: string;
    [key: string]: string | undefined;
}

export interface CmsFaq {
    id: number;
    question: string;
    answer: string;
    category?: string;
}

export interface CmsData {
    settings: CmsSettings;
    sections: CmsSections;
    faqs?: CmsFaq[];
}
