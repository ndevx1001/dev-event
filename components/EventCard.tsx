import { Ievent } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";

export function EventCard({ 
  title, 
  image, 
  slug, 
  date, 
  location, 
  time 
}: Ievent) {
  return (
  <Link href={`/events/${slug}`} id="event-card" className="hover:scale-[1.05] transition-transform duration-100 ">
    <Image src={image} alt={title} width={410} height={300} className="poster"/>

    <div className="flex flex-row gap-2">
      <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
      <p>{location}</p>
    </div>

    <p className="title">{title}</p>

    <div className="datetime">
      <div>
        <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
      <p>{date}</p>
      </div>
      <div>
        <Image src="/icons/clock.svg" alt="date" width={14} height={14} />
      <p>{time}</p>
      </div>
    </div>
  </Link>
  )
}
