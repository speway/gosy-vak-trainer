"use client";

import { useEntrance } from "@/hooks/use-entrance";
import Image from "next/image";
import column from "@/app/ionic.svg";

export function LoginColumn() {
  const columnRef = useEntrance<HTMLImageElement>();
  return (
    <Image
      ref={columnRef}
      className="column-art"
      src={column}
      alt=""
      unoptimized
      loading="eager"
      width={310}
      height={300}
    />
  );
}
