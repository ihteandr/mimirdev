"use server";

import { headers } from "next/headers";
import { createSubmission } from "../mail.js";

const submit = createSubmission();

export async function sendIdea(_previousState, formData) {
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0] ||
    "local";
  return submit(formData, ip);
}
