import { redirect } from "next/navigation";
import { DEFAULT_TEST_PREP_PACK_ID } from "@/lib/test-prep/packs";

export default function TestPrepIndexPage() {
  redirect(`/test-prep/${DEFAULT_TEST_PREP_PACK_ID}`);
}
