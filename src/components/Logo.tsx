import Image from "next/image";

/** Wordmark (dark surfaces use the light variant) or the symbol alone for tight spaces. */
export function Logo({ onDark = false, symbol = false }: { onDark?: boolean; symbol?: boolean }) {
  if (symbol) {
    return <Image src="/brand/symbol-no-clover.png" alt="EIRWAY" width={626} height={566} priority className="h-9 w-auto max-w-none shrink-0" />;
  }
  return (
    <Image
      src={onDark ? "/brand/wordmark-light.png" : "/brand/wordmark.png"}
      alt="EIRWAY"
      width={1079}
      height={192}
      priority
      className="h-6 w-auto max-w-none shrink-0 sm:h-7"
    />
  );
}
