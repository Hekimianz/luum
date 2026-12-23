import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { isStudioPath, studioPathHeader } from "./studio-path";

// Check each action independently before it can send a redirect or mutate data.
export async function requireStudioPath() {
  const path = (await headers()).get(studioPathHeader);
  if (!path || !isStudioPath(path)) notFound();
  return path;
}
