import { Schema, model, models, Document, Model } from 'mongoose';

export interface EventDocument extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type EventModel = Model<EventDocument>;

const createSlug = (title: string): string => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

const normalizeDate = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid event date');
  }

  return date.toISOString().split('T')[0];
};

const normalizeTime = (value: string): string => {
  const trimmed = value.trim();

  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(trimmed);
  if (match) {
    const [, hours, minutes] = match;
    return `${hours.padStart(2, '0')}:${minutes}`;
  }

  const asDate = new Date(`1970-01-01T${trimmed}`);
  if (Number.isNaN(asDate.getTime())) {
    throw new Error('Invalid event time');
  }

  const hours = asDate.getUTCHours().toString().padStart(2, '0');
  const minutes = asDate.getUTCMinutes().toString().padStart(2, '0');

  return `${hours}:${minutes}`;
};

const eventSchema = new Schema<EventDocument, EventModel>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    mode: { type: String, required: true, trim: true },
    audience: { type: String, required: true, trim: true },
    agenda: { type: [String], required: true, default: [] },
    organizer: { type: String, required: true, trim: true },
    tags: { type: [String], required: true, default: [] },
  },
  {
    timestamps: true,
    strict: true,
  }
);

eventSchema.index({ slug: 1 }, { unique: true });

eventSchema.pre('save', async function (this: EventDocument) {
  const requiredStringFields: Array<keyof EventDocument> = [
    'title',
    'description',
    'overview',
    'image',
    'venue',
    'location',
    'mode',
    'audience',
    'organizer',
  ];

  for (const field of requiredStringFields) {
    const value = this[field];
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`Field "${String(field)}" is required and cannot be empty`);
    }
  }

  if (!Array.isArray(this.agenda) || this.agenda.length === 0) {
    throw new Error('Field "agenda" is required and cannot be empty');
  }

  if (!Array.isArray(this.tags) || this.tags.length === 0) {
    throw new Error('Field "tags" is required and cannot be empty');
  }

  this.date = normalizeDate(this.date);
  this.time = normalizeTime(this.time);

  if (this.isNew || this.isModified('title')) {
    this.slug = createSlug(this.title);
  }
});

export const Event: EventModel =
  (models.Event as EventModel | undefined) || model<EventDocument, EventModel>('Event', eventSchema);

export default Event;
