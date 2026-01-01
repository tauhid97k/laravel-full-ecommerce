import { UserSidebar } from '@/components/user-sidebar';
import PublicLayout from '@/layouts/public-layout';
import { type PropsWithChildren } from 'react';

export default function UserLayout({ children }: PropsWithChildren) {
    return (
        <PublicLayout>
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar - now includes mobile menu */}
                    <UserSidebar />
                    
                    {/* Main Content */}
                    <main className="flex-1 min-w-0">
                        {children}
                    </main>
                </div>
            </div>
        </PublicLayout>
    );
}

