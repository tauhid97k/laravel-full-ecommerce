import { UserHeader } from '@/components/user-header';
import { UserSidebar } from '@/components/user-sidebar';
import { type PropsWithChildren } from 'react';

export default function UserLayout({ children }: PropsWithChildren) {
    return (
        <div className="min-h-screen bg-gray-100">
            <UserHeader />
            <div className="flex">
                <UserSidebar />
                <main className="flex-1">{children}</main>
            </div>
        </div>
    );
}

