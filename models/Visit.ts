import mongoose, { Schema } from "mongoose";

/**
 * What one visitor did on one day. The id is a hash that changes every day, so
 * it cannot follow a person from one day to the next. The address and the
 * browser it is made from are not stored.
 */
export interface IVisit {
  _id: string;
  /** "2026-12-11", in India time. */
  day: string;
  first: Date;
  last: Date;
  views: number;
  /** The addresses that were opened, with repeats. */
  pages: string[];
  source: string;
  device: string;
  /** Two letters, such as "IN". */
  country?: string;
}

/** Thirteen months, so that a month can be compared with the year before. */
const KEEP_SECONDS = 400 * 24 * 60 * 60;

const VisitSchema = new Schema<IVisit>(
  {
    _id: { type: String, required: true },
    day: { type: String, required: true, index: true },
    first: { type: Date, required: true },
    last: { type: Date, required: true, index: true },
    views: { type: Number, required: true },
    pages: { type: [String], default: undefined },
    source: { type: String, required: true },
    device: { type: String, required: true },
    country: String,
  },
  { versionKey: false },
);

VisitSchema.index({ first: 1 }, { expireAfterSeconds: KEEP_SECONDS });

const Visit: mongoose.Model<IVisit> =
  mongoose.models.Visit || mongoose.model<IVisit>("Visit", VisitSchema);

export default Visit;
