import Image from "next/image";
import logo from "../../assets/logo-horizontal.svg";

export function BrandLogo({ className }: { className: string }) {
  return (
    <Image
      src={logo}
      alt="LUUM"
      width={640}
      height={130}
      className={`h-auto ${className}`}
      unoptimized
    />
  );
}
