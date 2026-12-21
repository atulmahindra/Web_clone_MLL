"use client";

import { useId } from "react";
import SectionHeading from "./SectionHeading";

// The live enquiry form (Salesforce web-to-lead), framed on every page as live does on /logione.
export const DEFAULT_FORM_URL = "https://mahindralogistics.com/logione.php";

// "Connect With Us": the one shared form section. Photo on the left; heading and the live
// enquiry form (in an iframe) on the right. `formUrl` (set in the admin) swaps in another form page.
export default function ContactForm({ block }) {
  const { accent = "Connect", heading = "With Us", image } = block;
  const formUrl = String(block.formUrl || "").trim() || DEFAULT_FORM_URL;
  const uid = useId();

  return (
    <section className="contact" aria-labelledby={`${uid}-h`}>
      <div className="photo" style={image ? { backgroundImage: `url("${image}")` } : undefined} />
      <div className="form-side">
        <div id={`${uid}-h`} className="head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} align="left" />
        </div>
        <iframe className="embed" src={formUrl} title={[accent, heading].filter(Boolean).join(" ") || "Enquiry form"} loading="lazy" />
      </div>

      <style jsx>{`
        .contact {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fff;
        }
        /* Measured on live /contract-logistics and /logione. */
        .photo {
          min-height: 39.9375rem;
          background-color: #4b5d70;
          background-size: cover;
          background-position: center;
        }
        .form-side {
          padding: 2.1875rem 4.375rem 1.3125rem;
        }
        .head {
          margin: 0 0 0.375rem 0.625rem;
        }
        /* live: .iframe-container iframe { height: 550px; width: 100% }, 340px at 634px and below */
        .embed {
          display: block;
          width: 100%;
          height: 550px;
          border: 0;
        }
        /* Live stacks the photo above the form from tablet width down. */
        @media (max-width: 1024px) {
          .contact {
            grid-template-columns: 1fr;
          }
          .photo {
            min-height: 21.875rem;
            background-position: center top;
          }
          .form-side {
            padding: 2rem 1.5rem 2.5rem;
          }
        }
        @media (max-width: 767px) {
          .photo {
            min-height: 14rem;
          }
        }
        @media (max-width: 634px) {
          .embed {
            height: 340px;
          }
        }
      `}</style>
    </section>
  );
}
