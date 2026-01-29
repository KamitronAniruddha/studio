'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookCopy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AdminNav() {
    const pathname = usePathname();
    const navItems = [
        { href: '/admin/users', label: 'Users', icon: Users },
        { href: '/admin/syllabus', label: 'Syllabus', icon: BookCopy },
    ];
    return (
        <nav className="grid items-start gap-1">
            {navItems.map(item => (
                <Link key={item.href} href={item.href} legacyBehavior passHref>
                    <Button
                        variant={pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
                        className="w-full justify-start"
                    >
                        <item.icon className="mr-3 h-4 w-4" />
                        {item.label}
                    </Button>
                </Link>
            ))}
        </nav>
    );
}
