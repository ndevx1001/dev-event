import { Schema, model, models, Document, Model, Types } from 'mongoose';
import { Event } from './event.model';

export interface BookingDocument extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingModel = Model<BookingDocument>;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new Schema<BookingDocument, BookingModel>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
  },
  {
    timestamps: true,
    strict: true,
  }
);

bookingSchema.index({ eventId: 1 });

bookingSchema.pre('save', async function (this: BookingDocument) {
  if (!emailRegex.test(this.email)) {
    throw new Error('Invalid email address');
  }

  const eventExists = await Event.exists({ _id: this.eventId });

  if (!eventExists) {
    throw new Error('Cannot create booking: referenced event does not exist');
  }
});

export const Booking: BookingModel =
  (models.Booking as BookingModel | undefined) ||
  model<BookingDocument, BookingModel>('Booking', bookingSchema);

export default Booking;
