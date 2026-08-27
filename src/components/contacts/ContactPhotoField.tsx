"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { PHOTO_MAX_BYTES, PHOTO_MIME_TYPES } from "@/lib/contacts/schema";

export default function ContactPhotoField({
  initialValue,
  error,
}: {
  initialValue?: string;
  error?: string;
}) {
  const id = useId();
  const [photo, setPhoto] = useState(initialValue ?? "");
  const [clientError, setClientError] = useState<string>();
  const message = clientError ?? error;

  function choosePhoto(file: File | undefined) {
    setClientError(undefined);
    if (!file) return;
    if (!PHOTO_MIME_TYPES.includes(file.type as (typeof PHOTO_MIME_TYPES)[number])) {
      setClientError("Choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setClientError("Photo must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhoto(reader.result);
    };
    reader.onerror = () => setClientError("That photo could not be read. Try another file.");
    reader.readAsDataURL(file);
  }

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-foreground">
        Contact photo
        <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
          optional
        </span>
      </span>

      <input type="hidden" name="photo" value={photo} />
      <div className="flex items-center gap-4 rounded-lg border border-border bg-input/40 p-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-muted-foreground">
          {photo ? (
            <Image
              src={photo}
              alt="Contact photo preview"
              width={80}
              height={80}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-6 w-6" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={id}
              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md border border-border bg-secondary px-2.5 text-[13px] font-medium text-secondary-foreground transition-colors hover:bg-secondary/70"
            >
              {photo ? "Change photo" : "Choose photo"}
            </label>
            <input
              id={id}
              type="file"
              accept={PHOTO_MIME_TYPES.join(",")}
              className="sr-only"
              aria-describedby={`${id}-help${message ? ` ${id}-error` : ""}`}
              aria-invalid={message ? true : undefined}
              onChange={(event) => {
                choosePhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            {photo ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPhoto("");
                  setClientError(undefined);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove photo
              </Button>
            ) : null}
          </div>
          <p id={`${id}-help`} className="text-xs text-muted-foreground">
            JPEG, PNG, WebP, or GIF · 2 MB maximum
          </p>
          {message ? (
            <p id={`${id}-error`} role="alert" className="text-[13px] text-destructive">
              {message}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
