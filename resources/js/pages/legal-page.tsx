import { Head } from '@inertiajs/react';
import PublicLayout from '@/layouts/public-layout';

interface LegalPageData {
    title: string;
    content: string;
    is_active: boolean;
    updated_at: string | null;
}

interface Props {
    page: LegalPageData | null;
    pageType: 'terms' | 'privacy' | 'refund' | 'delivery';
}

const defaultTitles: Record<string, string> = {
    terms: 'Terms & Conditions',
    privacy: 'Privacy Policy',
    refund: 'Refund & Return Policy',
    delivery: 'Delivery Information',
};

export default function LegalPage({ page, pageType }: Props) {
    const title = page?.title || defaultTitles[pageType];
    const isComingSoon = !page || !page.is_active;

    return (
        <PublicLayout>
            <Head title={title} />
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-900 mb-6">{title}</h1>
                    
                    {isComingSoon ? (
                        <div className="bg-gray-50 rounded-lg p-12 text-center">
                            <div className="text-6xl mb-4">📄</div>
                            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
                                Coming Soon
                            </h2>
                            <p className="text-gray-600">
                                This page is currently being prepared. Please check back later.
                            </p>
                        </div>
                    ) : (
                        <>
                            {page?.updated_at && (
                                <p className="text-gray-600 mb-8">
                                    Last updated: {page.updated_at}
                                </p>
                            )}
                            <div 
                                className="prose prose-lg max-w-none prose-headings:text-gray-800 prose-p:text-gray-700 prose-li:text-gray-700 prose-a:text-[#6D182F] hover:prose-a:text-[#5a1426]"
                                dangerouslySetInnerHTML={{ __html: page?.content || '' }}
                            />
                        </>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
