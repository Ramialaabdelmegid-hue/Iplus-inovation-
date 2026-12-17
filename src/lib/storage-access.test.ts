import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync(new URL("../../drizzle/migrations/0004_restrict_media_reads_to_uploader.sql", import.meta.url), "utf8");

describe("private media read policy", () => {
  it("removes the broad public read policy", () => {
    expect(migration).toContain('DROP POLICY "boutique medias readable by everyone"');
    expect(migration).not.toMatch(/TO\s+anon/i);
  });
  it("requires the signed-in uploader and the owner role", () => {
    expect(migration).toMatch(/FOR SELECT TO authenticated/i);
    expect(migration).toContain("owner_id = (SELECT auth.uid()::text)");
    expect(migration).toContain("AND public.is_arha_owner()");
    expect(migration).toContain("bucket_id = 'boutique-medias'");
  });
});