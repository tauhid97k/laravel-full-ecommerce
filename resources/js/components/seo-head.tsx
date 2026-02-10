import { Head } from '@inertiajs/react';

export interface SEOProps {
    title: string;
    description?: string;
    keywords?: string;
    canonical?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'product' | 'event';
    twitterCard?: 'summary' | 'summary_large_image';
    twitterTitle?: string;
    twitterDescription?: string;
    twitterImage?: string;
    robots?: string;
    author?: string;
    publishedTime?: string;
    modifiedTime?: string;
    noindex?: boolean;
}

export function SEOHead({
    title,
    description,
    keywords,
    canonical,
    ogTitle,
    ogDescription,
    ogImage,
    ogType = 'website',
    twitterCard = 'summary_large_image',
    twitterTitle,
    twitterDescription,
    twitterImage,
    robots,
    author,
    publishedTime,
    modifiedTime,
    noindex = false,
}: SEOProps) {
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const canonicalUrl = canonical || currentUrl;
    
    const finalOgTitle = ogTitle || title;
    const finalOgDescription = ogDescription || description;
    const finalTwitterTitle = twitterTitle || finalOgTitle;
    const finalTwitterDescription = twitterDescription || finalOgDescription;
    const finalTwitterImage = twitterImage || ogImage;
    
    const robotsContent = noindex ? 'noindex, nofollow' : (robots || 'index, follow');

    return (
        <Head>
            <title>{title}</title>
            
            {/* Basic Meta Tags */}
            {description && <meta name="description" content={description} />}
            {keywords && <meta name="keywords" content={keywords} />}
            {author && <meta name="author" content={author} />}
            <meta name="robots" content={robotsContent} />
            
            {/* Canonical URL */}
            {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
            
            {/* Open Graph Tags */}
            <meta property="og:title" content={finalOgTitle} />
            {finalOgDescription && <meta property="og:description" content={finalOgDescription} />}
            <meta property="og:type" content={ogType} />
            {ogImage && <meta property="og:image" content={ogImage} />}
            {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
            <meta property="og:site_name" content="KenyaCaliforniaWines" />
            
            {/* Article-specific Open Graph */}
            {publishedTime && <meta property="article:published_time" content={publishedTime} />}
            {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
            
            {/* Twitter Card Tags */}
            <meta name="twitter:card" content={twitterCard} />
            <meta name="twitter:title" content={finalTwitterTitle} />
            {finalTwitterDescription && <meta name="twitter:description" content={finalTwitterDescription} />}
            {finalTwitterImage && <meta name="twitter:image" content={finalTwitterImage} />}
        </Head>
    );
}

export default SEOHead;
