import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Use these instead of next/link and next/navigation's router and pathname:
 * they keep the visitor's language in every link and redirect, and
 * usePathname returns the path without the language prefix.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
