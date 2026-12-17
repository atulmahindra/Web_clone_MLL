import SectionHeading from "./SectionHeading";

// YouTube / Vimeo links become an embedded player; a direct file plays in a <video>.
// rel=0: suggestions at the end come from the same channel, as on live.
function embedUrl(src = "") {
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(src);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(src);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return "";
}

// Live has two sizes: "wide" spans the content column less 10px a side (Alyte, 1150px),
// the default is 802px, centred (Green last-mile delivery).
export default function VideoBlock({ block }) {
  const { accent, heading, src = "", title = "Video", poster, wide } = block;
  if (!src) return null;
  const embed = embedUrl(src);
  const isFile = /\.(mp4|webm|ogg)(\?|$)/i.test(src);
  return (
    <section className={`video ${wide ? "wide" : ""}`}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
          </div>
        ) : null}
        <div className="frame">
          {embed || !isFile ? (
            <iframe src={embed || src} title={heading || title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
          ) : (
            <video src={src} poster={poster || undefined} controls preload="metadata" playsInline />
          )}
        </div>
      </div>

      <style jsx>{`
        .video {
          padding: 0 0 1.25rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .frame {
          position: relative;
          max-width: 50.125rem;
          margin: 0 auto;
          aspect-ratio: 16 / 9;
          background: #000;
        }
        .wide .frame {
          max-width: none;
          margin: 0 0.625rem;
        }
        iframe,
        video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
        }
      `}</style>
    </section>
  );
}
