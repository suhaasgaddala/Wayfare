import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "../../../../../lib/errors";
import { logError } from "../../../../../lib/logger";
import { estimateTrip } from "../../../../../modules/trips";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const result = await estimateTrip(payload);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: {
            code: "invalid_request",
            message: "Trip estimate request failed validation.",
            issues: error.flatten(),
          },
        },
        { status: 400 },
      );
    }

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

    logError("trip_estimate_failed", {
      error: error instanceof Error ? error.message : "unknown_error",
    });

    return NextResponse.json(
      {
        error: {
          code: "unexpected_error",
          message: "Unable to generate a trip estimate right now.",
        },
      },
      { status: 500 },
    );
  }
}
