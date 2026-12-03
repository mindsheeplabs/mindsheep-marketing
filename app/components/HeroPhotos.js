import { preload } from "react-dom";

/**
 * The hero photo (one, or several that cross-fade). Plain .webp files at 480
 * and 960 wide (public/people/hero, made by scripts/make-images.mjs), so
 * Cloudflare can cache them. Phones never show the photo (.hero__photo is
 * display:none under 900px), and lazy images that aren't displayed are never
 * fetched, so phones download none of them. On desktop the first one is
 * preloaded with a media query, so it still arrives first. Server component.
 *
 * photos: [{ name, alt }]  name is the file stem, e.g. "owner-tradie"
 */
const DESKTOP = "(min-width: 900px)";
const SIZES = `${DESKTOP} 480px, 1px`;
const set = (name) => `/people/hero/${name}-480.webp 480w, /people/hero/${name}-960.webp 960w`;

export default function HeroPhotos({ photos = [] }) {
  if (photos[0]) {
    preload(`/people/hero/${photos[0].name}-480.webp`, {
      as: "image",
      imageSrcSet: set(photos[0].name),
      imageSizes: SIZES,
      media: DESKTOP,
      fetchPriority: "high",
    });
  }
  return (
    <figure className="hero__photo" data-reveal>
      {photos.map((p, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={p.name}
          className={`face face--${i + 1}`}
          src={`/people/hero/${p.name}-480.webp`}
          srcSet={set(p.name)}
          sizes={SIZES}
          alt={p.alt}
          width={480}
          height={600}
          loading="lazy"
          decoding="async"
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
    </figure>
  );
}
