import React from "react";
import Image from "next/image";

const PLAYER_ICON_SRC = "/fi_user.svg";

type PlayerAvatarIconProps = {
  size?: number;
  className?: string;
};

export default function PlayerAvatarIcon({ size = 40, className }: PlayerAvatarIconProps) {
  return (
    <Image
      src={PLAYER_ICON_SRC}
      alt=""
      width={size}
      height={size}
      className={className ?? "shrink-0"}
      aria-hidden
    />
  );
}
