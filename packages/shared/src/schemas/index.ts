import { z } from "zod";
import {
  AIRPORT_ARRIVAL_STYLES,
  BAG_OPTIONS,
  RANKING_MODES,
  RISK_PROFILES,
} from "../constants/risk";

export const rawPlaceCandidateSchema = z.object({
  rawName: z.string().optional(),
  rawAddress: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  source: z.literal("google_maps"),
  url: z.string().url(),
  confidence: z.enum(["high", "medium", "low"]),
});

export const tripEstimateRequestSchema = z.object({
  origin: z.object({
    type: z.literal("saved_home"),
    address: z.string().min(3),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
  destination: z.object({
    rawName: z.string().optional(),
    rawAddress: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    source: z.literal("google_maps"),
    confidence: z.enum(["high", "medium", "low"]).optional(),
  }),
  preferences: z.object({
    rankingMode: z.enum(RANKING_MODES),
    bags: z.enum(BAG_OPTIONS),
    riskProfile: z.enum(RISK_PROFILES),
    airportArrivalStyle: z.enum(AIRPORT_ARRIVAL_STYLES),
  }),
  context: z.object({
    departureTimeMode: z.literal("leave_now"),
    locale: z.string().default("en-US"),
    timezone: z.string().default("UTC"),
  }),
});

export const homeValidationRequestSchema = z.object({
  address: z.string().min(3),
  placeId: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});
