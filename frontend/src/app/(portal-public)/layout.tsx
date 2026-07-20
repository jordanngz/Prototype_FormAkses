import Link from 'next/link';
import React from 'react';

export default function PortalPublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="bg-surface dark:bg-surface-dim w-full top-0 sticky z-50 border-b border-outline-variant dark:border-outline">
        <div className="max-w-container-max mx-auto px-margin-desktop flex justify-between items-center h-16">
          <Link href="/" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary dark:text-primary-fixed-dim hover:opacity-80 transition-opacity">
            LPS Form Acces
          </Link>
          <ul className="flex space-x-gutter items-center h-full">
            <li className="h-full flex items-center">
              <Link href="/" className="text-primary dark:text-primary-fixed-dim border-b-2 border-primary font-bold hover:text-primary dark:hover:text-primary-fixed transition-colors h-full flex items-center px-2 scale-95 duration-150 font-title-md">
                Home
              </Link>
            </li>
            <li className="h-full flex items-center">
              <Link href="/tracking" className="text-secondary dark:text-secondary-fixed font-normal hover:text-primary dark:hover:text-primary-fixed transition-colors h-full flex items-center px-2 scale-95 duration-150 font-title-md">
                Track Request
              </Link>
            </li>
          </ul>
        </div>
      </nav>
      
      {children}

      <footer className="w-full border-t border-outline-variant mt-auto py-stack-md text-center bg-surface-container-lowest">
        <div className="max-w-container-max mx-auto px-margin-desktop text-secondary font-label-md text-label-md">
            © 2026 Corporate Technical Services. All rights reserved.
        </div>
      </footer>
    </>
  );
}
