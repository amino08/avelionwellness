import { NextResponse } from "next/server";
import {
  processCheckout,
  type CheckoutRequestBody,
} from "@/lib/checkout-service";

export async function POST(request: Request) {
  let body: CheckoutRequestBody;

  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const result = await processCheckout(body);
  return NextResponse.json(result.body, { status: result.status });
}
