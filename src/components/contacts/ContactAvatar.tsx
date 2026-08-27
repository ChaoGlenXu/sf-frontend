import type { CSSProperties } from "react";
import Image from "next/image";
import { avatarHue, initials } from "@/lib/contacts/format";
import type { Contact } from "@/lib/contacts/types";

const SIZES = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
} as const;
const IMAGE_PIXELS = {
  sm: 32,
  md: 40,
  lg: 56,
} as const;

/** Initials bubble, tinted with a hue derived from the contact's email. */
export default function ContactAvatar({
  contact,
  size = "md",
}: {
  contact: Pick<Contact, "first_name" | "last_name" | "email" | "photo">;
  size?: keyof typeof SIZES;
}) {
  if (contact.photo) {
    return (
      <Image
        src={contact.photo}
        alt=""
        aria-hidden="true"
        draggable={false}
        width={IMAGE_PIXELS[size]}
        height={IMAGE_PIXELS[size]}
        unoptimized
        className={`inline-block shrink-0 select-none rounded-full object-cover ${SIZES[size]}`}
      />
    );
  }

  const style = {
    "--avatar-hue": avatarHue(contact.email),
  } as CSSProperties;

  return (
    <span
      aria-hidden="true"
      style={style}
      className={`contact-avatar inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold ${SIZES[size]}`}
    >
      {initials(contact)}
    </span>
  );
}
