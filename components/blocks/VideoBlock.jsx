import SectionHeading from "./SectionHeading";

// YouTube / Vimeo links become an embedded player; a direct file plays in a <video>.
function embedUrl(src = "") {
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(src);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(src);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return "";
}

export default function VideoBlock({ block }) {
  const { accent, heading, src = "", title = "Video", poster } = block;
  if (!src) return null;
  const embed = embedUrl(src);
  const isFile = /\.(mp4|webm|ogg)(\?|$)/i.test(src);
  return (
    <section className="video">
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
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
          padding: 1.875rem 0 2.5rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .frame {
          position: relative;
          max-width: 60rem;
          margin: 0 auto;
          aspect-ratio: 16 / 9;
          background: #111;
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
