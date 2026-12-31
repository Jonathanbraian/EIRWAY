import Image from "next/image";

/** Header logo: the symbol with the clover (about 40px high on phones, 48px from the sm breakpoint). */
export function Logo() {
  return (
    <Image
      src="/brand/symbol.png"
      alt="EIRWAY"
      width={757}
      height={598}
      priority
      className="h-10 w-auto max-w-none shrink-0 sm:h-12"
    />
  );
}
