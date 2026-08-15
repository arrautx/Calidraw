import Image from "next/image";
import logo from "@/assest/logo.png";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <span
      className={
        className ??
        "flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg"
      }
    >
      <Image
        src={logo}
        alt="Calidraw logo"
        width={1254}
        height={1254}
        className="h-full w-full object-cover"
        priority
      />
    </span>
  );
}