import React from 'react';

type IconProps = {
    className?: string;
};

function createIcon(children: React.ReactNode) {
    return ({ className }: IconProps): React.ReactElement => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {children}
        </svg>
    );
}

export const ShieldIcon = createIcon(
    <>
        <path d="M12 3l7 3v6c0 4.6-2.8 7.9-7 9-4.2-1.1-7-4.4-7-9V6l7-3z" />
        <path d="M9.5 12.5l1.7 1.7 3.3-4" />
    </>
);

export const GridIcon = createIcon(
    <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </>
);

export const ServerIcon = createIcon(
    <>
        <rect x="4" y="4" width="16" height="6" rx="2" />
        <rect x="4" y="14" width="16" height="6" rx="2" />
        <path d="M8 7h.01" />
        <path d="M8 17h.01" />
        <path d="M12 7h6" />
        <path d="M12 17h6" />
    </>
);

export const AlertIcon = createIcon(
    <>
        <path d="M12 4l8 14H4l8-14z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
    </>
);

export const PlusIcon = createIcon(
    <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
    </>
);

export const ActivityIcon = createIcon(
    <path d="M3 12h4l2-5 4 10 2-5h6" />
);

export const CpuIcon = createIcon(
    <>
        <rect x="7" y="7" width="10" height="10" rx="2" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
    </>
);

export const MemoryIcon = createIcon(
    <>
        <rect x="4" y="7" width="16" height="10" rx="2" />
        <path d="M7 10h2M11 10h2M15 10h2M7 14h10M6 4v3M10 4v3M14 4v3M18 4v3M6 17v3M10 17v3M14 17v3M18 17v3" />
    </>
);

export const DiskIcon = createIcon(
    <>
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v8c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
        <path d="M5 10c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
);

export const LogoutIcon = createIcon(
    <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M16 17l5-5-5-5" />
        <path d="M21 12H9" />
    </>
);

export const UserIcon = createIcon(
    <>
        <path d="M20 21a8 8 0 0 0-16 0" />
        <circle cx="12" cy="8" r="4" />
    </>
);

export const CrownIcon = createIcon(
    <>
        <path d="M4 18l2-10 6 5 6-5 2 10H4z" />
        <path d="M6 18h12" />
        <path d="M6 8l-2-3M12 13V4M18 8l2-3" />
    </>
);

export const CheckIcon = createIcon(
    <path d="M5 13l4 4L19 7" />
);

export const ClockIcon = createIcon(
    <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
    </>
);

export const TrashIcon = createIcon(
    <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6M14 11v6" />
    </>
);

export const SearchIcon = createIcon(
    <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
    </>
);
