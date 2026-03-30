import { realDinaguaAdapter } from "@/lib/sources/adapters/real-dinagua-adapter";
import { realInumetBulletinAdapter } from "@/lib/sources/adapters/real-inumet-bulletin-adapter";
import { realInumetCsvAdapter } from "@/lib/sources/adapters/real-inumet-csv-adapter";
import { realOseAdapter } from "@/lib/sources/adapters/real-ose-adapter";
import type { SourceAdapter } from "@/lib/types";

export const sourceAdapters: SourceAdapter[] = [
  realOseAdapter,
  realDinaguaAdapter,
  realInumetBulletinAdapter,
  realInumetCsvAdapter
];
