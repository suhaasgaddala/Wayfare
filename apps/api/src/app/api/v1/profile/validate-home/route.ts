import { homeValidationRequestSchema } from "@wayfare/shared";
import { NextResponse } from "next/server";
import { AppError } from "../../../../../lib/errors";
import { normalizeHome } from "../../../../../modules/geocoding";

export async function POST(request: Request) {
  try {
    const payload = homeValidationRequestSchema.parse(await request.json());
    const normalized = normalizeHome(payload);

    return NextResponse.json({ home: normalized });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        {
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        error: {
          code: "unexpected_error",
          message: "Unable to validate home address.",
        },
      },
      { status: 500 },
    );
  }
}
