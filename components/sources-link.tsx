import Link from "next/link";
import { Icon } from "@/components/icons";

/**
 * A small "how this is worked out" link under a health figure. It opens the
 * part of the How we calculate page that explains the figure and lists the
 * published sources behind it (Apple asks health apps to make these easy to find).
 */
export default function SourcesLink({
  anchor,
  children = "How this is worked out, with sources",
  className = "mt-3",
}: {
  anchor?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={`${className} text-xs`}>
      <Link
        href={`/how-we-calculate${anchor ? `#${anchor}` : ""}`}
        className="inline-flex min-h-8 items-center gap-1 font-semibold text-leaf underline-offset-4 hover:underline"
      >
        <Icon name="learn" className="size-3.5" />
        {children}
      </Link>
    </p>
  );
}
