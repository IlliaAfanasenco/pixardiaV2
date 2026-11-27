import type { MobileProjectCategory } from "@/features/contact/contactPrefill";

export default function FieldIcon({ type }: { type: MobileProjectCategory | "user" | "email" | "shield" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {type === "user" && <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>}
            {type === "email" && <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>}
            {type === "web" && <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 9h20M6 6.5h.01M9 6.5h.01" /></>}
            {type === "apps" && <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M10 18h4" /></>}
            {type === "automation" && <><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6M2 12h2m16 0h2" /></>}
            {type === "other" && <><path d="m12 3 9 9-9 9-9-9 9-9Z" /><path d="M12 8v5m0 3h.01" /></>}
            {type === "shield" && <><path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z" /><path d="m8 12 3 3 5-6" /></>}
        </svg>
    );
}
