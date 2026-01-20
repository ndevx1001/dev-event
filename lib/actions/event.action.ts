'use server';

import Event, { IEvent } from "@/database/event.model";
import connectToDatabase from "../mongodb";

export const getSimilarEventsBySlug = async (slug: string): Promise<IEvent[]> => {
  try{
    if(!slug) throw new Error('Empty slug'); 
    await connectToDatabase();

    const event = await Event.findOne({ slug });

    if(!event) throw new Error('Event not found');

    const similarEvents: IEvent[] = await Event.find(
      { _id: { $ne: event._id }, 
      tags: { $in: event.tags } 
      })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean<IEvent[]>();

    return similarEvents;
      
  } catch(e){
    console.error('getSimilarEventsBySlug error:', e);
    return [];
  }
}