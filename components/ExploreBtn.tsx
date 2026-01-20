'use client';

import Image from "next/image";

const ExploreBtn = () => {
  return (
    <button type="button" id="explore-btn" className="mt-7 mx-auto hover:bg-[#0d2524]" onClick={() => console.log('CLICK')}>
      <a href="#events">
        Explore Events
        <Image
         src="/icons/arrow-down.svg" 
         alt="arrow-down" 
         width={24} 
         height={24}
         style={{ height: 'auto' }} />
      </a>
    </button>
  )
}

export default ExploreBtn