import { picture } from "../data/pictures";
/** Decorative: the meaning is always written beside it. */
export function WordPicture({ senseId }: { senseId: string }) {
  const src = picture(senseId);
  return src ? (
    <img
      key={src}
      className="wordPicture"
      src={src}
      width={256}
      height={256}
      loading="lazy"
      alt=""
      onError={(e) => {
        e.currentTarget.hidden = true;
      }}
    />
  ) : null;
}
