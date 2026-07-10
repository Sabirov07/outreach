export function isPrismaConnectionError(error: unknown) {
  if (!(error instanceof Error)) return false;

  const name = error.name.toLowerCase();
  const message = error.message.toLowerCase();

  return (
    name.includes("prismaclientinitializationerror") ||
    message.includes("error querying the database") ||
    message.includes("tenant/user") ||
    message.includes("enotfound") ||
    message.includes("connection refused") ||
    message.includes("can't reach database server")
  );
}

export function getPrismaConnectionHint(error: unknown) {
  if (!(error instanceof Error)) {
    return "Check DATABASE_URL and DIRECT_URL, then restart the development server.";
  }

  const message = error.message.toLowerCase();

  if (message.includes("tenant/user")) {
    return "The Supabase project/user in DATABASE_URL was not found. Refresh DATABASE_URL and DIRECT_URL from Supabase, then restart the development server.";
  }

  if (message.includes("enotfound")) {
    return "The database host could not be resolved. Check the project ref and host in DATABASE_URL.";
  }

  return "Check DATABASE_URL and DIRECT_URL, then restart the development server.";
}
