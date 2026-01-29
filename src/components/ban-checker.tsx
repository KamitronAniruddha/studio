
'use client';
import { useUserProfile } from '@/contexts/user-profile-context';
import { BannedScreen } from '@/components/banned-screen';
import { Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';

const unauthedRoutes = ['/login', '/signup'];

export function BanChecker({ children }: { children: React.ReactNode }) {
    const { profile, loading } = useUserProfile();
    const pathname = usePathname();

    // Don't show loader or ban screen on public pages
    if (unauthedRoutes.includes(pathname) || pathname === '/') {
        return <>{children}</>;
    }

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
        );
    }
    
    if (profile) {
        const isBanned = profile.isBanned === true;
        const banExpires = profile.banExpiresAt ? profile.banExpiresAt.toDate() : null;
        const banIsActive = isBanned && (!banExpires || banExpires > new Date());
        
        if (banIsActive) {
            return <BannedScreen banExpiresAt={banExpires} />;
        }
    }
    
    return <>{children}</>;
}
