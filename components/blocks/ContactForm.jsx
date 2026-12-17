"use client";

import { useId, useState } from "react";
import SectionHeading from "./SectionHeading";

const DEFAULT_INTERESTS = ["Contract Logistics", "Freight Forwarding", "B2B Express", "Last Mile Delivery", "Mobility Solutions", "Green Logistics", "Others"];
const LIMIT = 160;
const FIELDS = [
  ["firstName", "First Name", "text", "given-name"],
  ["lastName", "Last Name", "text", "family-name"],
  ["email", "Email Address", "email", "email"],
  ["company", "Name of the Company", "text", "organization"],
  ["city", "City", "text", "address-level2"],
  ["mobile", "Mobile Number", "tel", "tel"],
];

// "Connect With Us": photo on the left, enquiry form on the right.
// The site has no mail server, so sending opens the visitor's email app addressed to `email`
// (set in the admin); with no address set it only confirms the details were filled in.
export default function ContactForm({ block }) {
  const { accent = "Connect", heading = "With Us", image, email, interests } = block;
  const options = interests && interests.length ? interests : DEFAULT_INTERESTS;
  const uid = useId();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  function validate() {
    const er = {};
    FIELDS.forEach(([k, label]) => {
      if (!String(values[k] || "").trim()) er[k] = `Enter your ${label.toLowerCase()}`;
    });
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) er.email = "Enter an email address like name@company.com";
    if (values.mobile && !/^[+\d][\d\s-]{6,}$/.test(values.mobile)) er.mobile = "Enter a phone number using digits";
    if (!values.interest) er.interest = "Choose what you are interested in";
    if (!String(values.remarks || "").trim()) er.remarks = "Tell us a little about your requirement";
    return er;
  }

  function submit(e) {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (email) {
      const body = [
        `Name: ${values.firstName} ${values.lastName}`,
        `Email: ${values.email}`,
        `Company: ${values.company}`,
        `City: ${values.city}`,
        `Mobile: ${values.mobile}`,
        `Interested in: ${values.interest}`,
        "",
        values.remarks,
      ].join("\n");
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Enquiry: ${values.interest}`)}&body=${encodeURIComponent(body)}`;
    }
    setSent(true);
  }

  const left = LIMIT - String(values.remarks || "").length;

  return (
    <section className="contact" aria-labelledby={`${uid}-h`}>
      <div className="photo" style={image ? { backgroundImage: `url("${image}")` } : undefined} />
      <div className="form-side">
        <div id={`${uid}-h`} className="head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} align="left" />
        </div>
        {sent ? (
          <p className="thanks" role="status">
            Thank you, {values.firstName}. {email ? "Your email app has opened with your details — press Send there to reach us." : "We have your details and will be in touch."}
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            {FIELDS.map(([k, label, type, auto]) => (
              <div key={k} className="field">
                <label className="sr" htmlFor={`${uid}-${k}`}>
                  {label} (required)
                </label>
                <input
                  id={`${uid}-${k}`}
                  type={type}
                  autoComplete={auto}
                  placeholder={`${label}*`}
                  value={values[k] || ""}
                  onChange={set(k)}
                  aria-invalid={errors[k] ? true : undefined}
                  aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
                />
                {errors[k] ? (
                  <p className="err" id={`${uid}-${k}-err`}>
                    {errors[k]}
                  </p>
                ) : null}
              </div>
            ))}
            <div className="field">
              <label className="sr" htmlFor={`${uid}-interest`}>
                Interested In (required)
              </label>
              <select
                id={`${uid}-interest`}
                value={values.interest || ""}
                onChange={set("interest")}
                aria-invalid={errors.interest ? true : undefined}
                aria-describedby={errors.interest ? `${uid}-interest-err` : undefined}
              >
                <option value="" disabled>
                  Interested In*
                </option>
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              {errors.interest ? (
                <p className="err" id={`${uid}-interest-err`}>
                  {errors.interest}
                </p>
              ) : null}
            </div>
            {/* "Remarks" is a floating label, as on live: it shrinks to the top edge once the box is in use. */}
            <div className={`field floating ${values.remarks ? "filled" : ""}`}>
              <textarea
                id={`${uid}-remarks`}
                rows={3}
                maxLength={LIMIT}
                value={values.remarks || ""}
                onChange={set("remarks")}
                aria-invalid={errors.remarks ? true : undefined}
                aria-describedby={`${uid}-count${errors.remarks ? ` ${uid}-remarks-err` : ""}`}
              />
              <label className="float-label" htmlFor={`${uid}-remarks`}>
                Remarks<span aria-hidden="true">*</span>
                <span className="sr"> (required)</span>
              </label>
              <p className="count" id={`${uid}-count`}>
                {left} characters left
              </p>
              {errors.remarks ? (
                <p className="err" id={`${uid}-remarks-err`}>
                  {errors.remarks}
                </p>
              ) : null}
            </div>
            <button type="submit" className="submit">
              Submit
            </button>
          </form>
        )}
      </div>

      <style jsx>{`
        .contact {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fff;
        }
        /* Measured on live /contract-logistics (its form is Bootstrap-styled, inside an iframe). */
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
        form {
          padding: 0 0.75rem;
        }
        .field {
          position: relative;
          margin-bottom: 1rem;
        }
        input,
        select,
        textarea {
          display: block;
          box-sizing: border-box;
          width: 100%;
          margin: 0;
          padding: 0.375rem 0.75rem;
          border: 1px solid #ced4da;
          border-radius: 0;
          background: #fff;
          font: inherit;
          font-size: 0.75rem;
          line-height: 1.5;
          color: #212529;
          outline: none;
          transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }
        input,
        select {
          height: 2rem;
        }
        select {
          appearance: none;
          border-radius: 4px;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.75rem center;
          background-size: 16px 12px;
          padding-right: 2.25rem;
        }
        textarea {
          height: 3.75rem;
          padding: 1rem 0.75rem;
          resize: vertical;
        }
        input::placeholder {
          color: #6c757d;
        }
        input:focus,
        select:focus,
        textarea:focus {
          border-color: #86b7fe;
          box-shadow: 0 0 0 4px rgba(13, 110, 253, 0.25);
        }
        [aria-invalid="true"] {
          border-color: #e8002f;
        }
        .float-label {
          position: absolute;
          top: 1rem;
          left: 0.75rem;
          font-size: 0.8125rem;
          line-height: 1;
          color: #6c757d;
          pointer-events: none;
          transform-origin: 0 0;
          transition: opacity 0.1s ease-in-out, transform 0.1s ease-in-out;
        }
        .floating:focus-within textarea,
        .floating.filled textarea {
          padding: 1.625rem 0.75rem 0.625rem;
        }
        .floating:focus-within .float-label,
        .floating.filled .float-label {
          opacity: 0.65;
          transform: scale(0.85) translateY(-0.5rem) translateX(0.15rem);
        }
        .count {
          margin: 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #231f20;
        }
        .err {
          margin: 0.3rem 0 0;
          font-size: 0.75rem;
          color: #c00027;
        }
        .submit {
          margin: 0;
          padding: 0.375rem 1.25rem;
          border: 1px solid #e8002f;
          background: #e8002f;
          font: inherit;
          font-size: 0.75rem;
          font-weight: 600;
          line-height: 1.5;
          color: #fff;
          text-transform: uppercase;
          cursor: pointer;
          transition: background-color 0.15s ease-in-out, border-color 0.15s ease-in-out;
        }
        .submit:hover {
          background: #970421;
          border-color: #970421;
        }
        .submit:focus-visible {
          outline: 2px solid #231f20;
          outline-offset: 2px;
        }
        .thanks {
          max-width: 30rem;
          margin: 1rem 0 0;
          padding: 1rem 1.25rem;
          border-left: 3px solid #e8002f;
          background: #f6f6f6;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: #231f20;
        }
        .sr {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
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
      `}</style>
    </section>
  );
}
