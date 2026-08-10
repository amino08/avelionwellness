/**
 * Verifies Supabase inquiry persistence for Avelion Wellness project only.
 * Run: node --env-file=.env.local scripts/test-supabase-inquiry.mjs
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("FAIL: Missing Supabase env vars.");
  process.exit(1);
}

if (!url.includes("fplcylimedlzvobzkrpr")) {
  console.error("FAIL: Supabase URL does not match Avelion Wellness project ref.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const testRef = `TEST-INQ-${Date.now()}`;

const row = {
  inquiry_ref: testRef,
  product_id: "bpc-157-5mg",
  product_name: "BPC-157",
  product_strength: "5mg",
  quantity: 1,
  status: "new",
  customer_email: "test-inquiry@avelionwellness.test",
  customer_first_name: "TEST",
  customer_last_name: "Inquiry",
  customer_phone: null,
};

const { error: insertError } = await supabase
  .from("inquiries")
  .insert(row);

if (insertError) {
  console.error("FAIL: Insert error:", insertError.message);
  process.exit(1);
}

const { data: readback, error: readError } = await supabase
  .from("inquiries")
  .select("*")
  .eq("inquiry_ref", testRef)
  .maybeSingle();

if (readError || !readback) {
  console.error("FAIL: Readback error:", readError?.message ?? "not found");
  process.exit(1);
}

const { error: deleteError } = await supabase
  .from("inquiries")
  .delete()
  .eq("inquiry_ref", testRef);

if (deleteError) {
  console.warn("WARN: Could not delete test row:", deleteError.message);
} else {
  console.log("PASS: Test inquiry row deleted.");
}

console.log("PASS: Supabase inquiry insert + readback verified.");
console.log("Project ref: fplcylimedlzvobzkrpr");
