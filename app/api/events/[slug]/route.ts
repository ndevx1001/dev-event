import Event, { IEvent } from "@/database/event.model";
import connectToDatabase from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";


export async function GET(req: NextRequest, context: { params : Promise<{slug: string}> }) {
   try {
    await connectToDatabase();
    
    const { slug } = await context.params;

    if(!slug || typeof slug !== 'string' || slug.trim() === '') {
      return NextResponse.json({ message: 'Empty slug' }, { status: 400 });
    }

    const sanitizedSlug = slug.trim().toLowerCase();

    const event: IEvent | null = await Event.findOne({ slug }).lean();

    if(!event) return NextResponse.json({ message: 'Event not found' }, { status: 404 });

    return NextResponse.json({ message: 'Success', event }, { status: 200 });
   } catch(e) {
    return NextResponse.json({ message: 'Error', error: e instanceof Error ? e.message : 'Unknown error' }, { status: 500 })
   }  
}