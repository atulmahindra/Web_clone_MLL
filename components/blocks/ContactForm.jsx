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
          <SectionHeading accent={accent} heading={heading} align="left" />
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
            <div className="field">
              <label className="sr" htmlFor={`${uid}-remarks`}>
                Remarks (required)
              </label>
              <textarea
                id={`${uid}-remarks`}
                rows={3}
                maxLength={LIMIT}
                placeholder="Remarks*"
                value={values.remarks || ""}
                onChange={set("remarks")}
                aria-invalid={errors.remarks ? true : undefined}
                aria-describedby={`${uid}-count${errors.remarks ? ` ${uid}-remarks-err` : ""}`}
              />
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
        .photo {
          min-height: 32rem;
          background-color: #4b5d70;
          background-size: cover;
          background-position: center;
        }
        .form-side {
          padding: 2.2rem 5.1rem 3rem 4.9rem;
        }
        .head {
          margin-bottom: 0.5rem;
        }
        form {
          max-width: 33.5rem;
        }
        .field {
          margin-bottom: 1rem;
        }
        input,
        select,
        textarea {
          display: block;
          box-sizing: border-box;
          width: 100%;
          margin: 0;
          padding: 0 0.8rem;
          border: 1px solid #c8c8c8;
          border-radius: 0;
          background: #fff;
          font: inherit;
          font-size: 0.8125rem;
          color: #231f20;
          outline: none;
          transition: border-color 0.2s ease;
        }
        input,
        select {
          height: 2rem;
        }
        select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23231f20' stroke-width='1.5'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.9rem center;
          padding-right: 2.25rem;
        }
        textarea {
          height: 3.75rem;
          padding-top: 1rem;
          resize: vertical;
        }
        input::placeholder,
        textarea::placeholder {
          color: #6b6b6b;
        }
        input:focus,
        select:focus,
        textarea:focus {
          border-color: #231f20;
        }
        [aria-invalid="true"] {
          border-color: #e8002f;
        }
        .count {
          margin: 0.3rem 0 0;
          font-size: 0.875rem;
          color: #231f20;
        }
        .err {
          margin: 0.3rem 0 0;
          font-size: 0.75rem;
          color: #c00027;
        }
        .submit {
          margin-top: 0.4rem;
          padding: 0.5rem 1.3rem;
          border: 0;
          background: #e8002f;
          font: inherit;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #fff;
          text-transform: uppercase;
          cursor: pointer;
        }
        .submit:hover {
          background: #c00027;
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
        @media (max-width: 900px) {
          .form-side {
            padding: 2rem 1.5rem 2.5rem;
          }
        }
        @media (max-width: 767px) {
          .contact {
            grid-template-columns: 1fr;
          }
          .photo {
            min-height: 14rem;
          }
        }
      `}</style>
    </section>
  );
}
