"use client";

import { useActionState } from "react";
import Button from "@/components/Button";
import { contactAction } from "@/app/actions/contact";
import type { FormState } from "@/app/actions/auth";

const input = "mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-purple-500";

export default function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(contactAction, undefined);

  return (
    <form action={action} className="space-y-5">
      <label className="block text-sm font-medium">
        Full Name
        <input name="name" placeholder="Your name" className={input} />
      </label>
      <label className="block text-sm font-medium">
        Email Address
        <input name="email" placeholder="Your email" className={input} />
      </label>
      <label className="block text-sm font-medium">
        Subject
        <input name="subject" placeholder="Message subject" className={input} />
      </label>
      <label className="block text-sm font-medium">
        Message
        <textarea name="message" rows={5} placeholder="Write your message..." className={input} />
      </label>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">{state.success}</p>}

      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send Message"}</Button>
    </form>
  );
}
