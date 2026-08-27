"use client";

import {
  type ChangeEvent,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { AlertCircle, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import Field from "@/components/ui/Field";
import Button, { buttonClasses } from "@/components/ui/Button";
import ContactAvatar from "@/components/contacts/ContactAvatar";
import {
  CONTACT_FIELD_GROUPS,
  CONTACT_PHOTO_ACCEPT,
  photoFileError,
} from "@/lib/contacts/schema";
import {
  EMPTY_FORM_STATE,
  type Contact,
  type ContactInput,
  type FormState,
} from "@/lib/contacts/types";

export type ContactFormAction = (
  state: FormState,
  formData: FormData,
) => Promise<FormState>;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : null}
      {pending ? "Saving…" : label}
    </Button>
  );
}

function ContactPhotoField({
  contact,
  photo,
  error,
}: {
  contact?: Contact;
  photo: string;
  error?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerRef = useRef<FileReader | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const currentPhoto = selectedPhoto ?? photo;
  const visibleError = clientError ?? error;
  const errorId = "field-photo-error";

  useEffect(
    () => () => {
      const reader = readerRef.current;
      readerRef.current = null;
      if (reader?.readyState === FileReader.LOADING) reader.abort();
    },
    [],
  );

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const previousReader = readerRef.current;
    readerRef.current = null;
    if (previousReader?.readyState === FileReader.LOADING) {
      previousReader.abort();
    }

    const file = event.target.files?.[0];
    setClientError(null);
    if (!file) return;

    const validationError = photoFileError(file);
    if (validationError) {
      setClientError(validationError);
      return;
    }

    const reader = new FileReader();
    readerRef.current = reader;
    reader.onload = () => {
      if (readerRef.current !== reader) return;
      if (typeof reader.result === "string") {
        setSelectedPhoto(reader.result);
      } else {
        setClientError("Photo could not be read.");
      }
    };
    reader.onerror = () => {
      if (readerRef.current === reader) {
        setClientError("Photo could not be read.");
      }
    };
    reader.onloadend = () => {
      if (readerRef.current === reader) readerRef.current = null;
    };
    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    const reader = readerRef.current;
    readerRef.current = null;
    if (reader?.readyState === FileReader.LOADING) reader.abort();
    setSelectedPhoto("");
    setClientError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <fieldset className="space-y-4">
      <legend className="sr-only">Profile photo</legend>

      <div className="border-b border-hairline pb-2">
        <h2 className="font-display text-sm font-semibold text-foreground">
          Profile photo
        </h2>
        <p className="text-[13px] text-muted-foreground">
          PNG, JPEG, WebP, or GIF up to 1 MB.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {currentPhoto ? (
          <Image
            src={currentPhoto}
            alt=""
            aria-hidden="true"
            width={80}
            height={80}
            unoptimized
            className="h-20 w-20 rounded-full border border-border object-cover"
            draggable={false}
          />
        ) : contact ? (
          <ContactAvatar contact={contact} size="lg" />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-secondary/40 text-muted-foreground"
          >
            <ImagePlus className="h-7 w-7" strokeWidth={1.75} />
          </span>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="hidden"
            name="photo"
            value={selectedPhoto === null ? photo : ""}
          />
          <input
            ref={fileInputRef}
            id="field-photo-file"
            name="photo_file"
            type="file"
            accept={CONTACT_PHOTO_ACCEPT}
            onChange={handlePhotoChange}
            aria-invalid={visibleError ? true : undefined}
            aria-describedby={visibleError ? errorId : undefined}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="field-photo-file"
              className={buttonClasses("secondary")}
            >
              <Upload className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Upload photo
            </label>
            {currentPhoto ? (
              <button
                type="button"
                onClick={clearPhoto}
                className={buttonClasses("ghost")}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>
          {visibleError ? (
            <p id={errorId} role="alert" className="text-[13px] text-destructive">
              {visibleError}
            </p>
          ) : null}
        </div>
      </div>
    </fieldset>
  );
}

/**
 * Create/edit form. The field list comes from `CONTACT_FIELD_GROUPS`, and the
 * action is a bound server action — so a submit is a plain POST that works
 * before hydration and reports errors through `useActionState`.
 */
export default function ContactForm({
  action,
  contact,
  submitLabel,
  cancelHref,
}: {
  action: ContactFormAction;
  contact?: Contact;
  submitLabel: string;
  cancelHref: string;
}) {
  const [state, formAction] = useActionState(action, EMPTY_FORM_STATE);

  function valueFor(name: keyof ContactInput): string {
    return state.values?.[name] ?? contact?.[name] ?? "";
  }

  return (
    <form action={formAction} noValidate className="space-y-8">
      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>{state.message}</span>
        </div>
      ) : null}

      <ContactPhotoField
        contact={contact}
        photo={valueFor("photo")}
        error={state.fieldErrors?.photo}
      />

      {CONTACT_FIELD_GROUPS.map((group) => (
        <fieldset key={group.title} className="space-y-4">
          <legend className="sr-only">{group.title}</legend>

          <div className="border-b border-hairline pb-2">
            <h2 className="font-display text-sm font-semibold text-foreground">
              {group.title}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {group.description}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {group.fields.map((field) => (
              <Field
                key={field.name}
                field={field}
                defaultValue={valueFor(field.name)}
                error={state.fieldErrors?.[field.name]}
              />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex items-center gap-2 border-t border-hairline pt-4">
        <SubmitButton label={submitLabel} />
        <Link href={cancelHref} className={buttonClasses("secondary")}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
