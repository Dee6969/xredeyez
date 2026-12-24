import Image from "next/image";
import Link from "next/link";
import type { City } from "../data/platform";

export default function DestinationTile({ city, count, priority = false }: { city: City; count: number; priority?: boolean }) {
  return (
    <Link href={`/cities/${city.slug}`} className="dt">
      <Image
        src={city.heroImage}
        alt=""
        fill
        priority={priority}
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 290px"
        style={{ objectFit: "cover" }}
      />
      <span className="dt-text">
        <strong>{city.name}</strong>
        <span>{count} places</span>
      </span>
    </Link>
  );
}
