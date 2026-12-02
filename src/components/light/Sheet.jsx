import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { announcement } from "../../announcement";
import useData from "./useData";

// Tracks which section is being read, for the table of contents.
const useActiveSection = (ids) => {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const targets = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (targets.length === 0) return undefined;

    const update = () => {
      const line = 140;
      let current = targets[0].id;
      targets.forEach((el) => {
        if (el.getBoundingClientRect().top - line <= 0) current = el.id;
      });
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      setActive(atBottom ? targets[targets.length - 1].id : current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key]);

  return active;
};

export const Availability = ({ compact = false }) => {
  const { t: translate } = useTranslation();
  const { pathname } = useLocation();
  const onContact = /\/contact\/?$/.test(pathname);
  const message = translate("announcement.message", { defaultValue: "" });
  if (!announcement.enabled || !message.trim()) return null;

  return (
    <div className={`ds-avail ${compact ? "ds-avail--compact" : ""}`}>
      <p className="ds-avail-status">
        <span className="ds-dot" aria-hidden="true" />
        {translate("light.welcome.title")}
      </p>
      <p className="ds-avail-text">
        {announcement.href ? (
          <a href={announcement.href} target="_blank" rel="noreferrer">
            {message}
          </a>
        ) : (
          message
        )}
      </p>
      {!onContact && (
        <Link to="/pro/contact" className="ds-avail-link">
          {translate("home.contact")}
          <ArrowRightIcon className="btn-icon" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
};

const Toc = ({ sections, active, availability = true }) => {
  const { t: translate } = useTranslation();
  const data = useData();
  const links = (data?.socials || []).filter((s) => s.link?.startsWith("http"));

  return (
    <aside className="ds-toc">
      <div className="ds-toc-inner">
        {sections.length > 0 && (
          <nav aria-label={translate("light.sections")}>
            <p className="ds-toc-label" aria-hidden="true">
              {translate("light.toc")}
            </p>
            <ol className="ds-toc-list">
              {sections.map((section, i) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="ds-toc-link"
                    aria-current={
                      active === section.id ? "location" : undefined
                    }
                  >
                    <span className="ds-toc-num">{i + 1}</span>
                    <span className="ds-toc-title">{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="ds-toc-extra">
          {availability && <Availability compact />}
          {links.length > 0 && (
            <ul className="ds-toc-socials">
              {links.map((social) => (
                <li key={social.link}>
                  <a href={social.link} target="_blank" rel="noreferrer">
                    {social.name}
                    <ArrowUpRightIcon className="btn-icon" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
};

// One page of the datasheet: a table of contents on the left, the sheet on
// the right. `sections` lists { id, title } in reading order.
const Sheet = ({
  sections = [],
  head,
  children,
  as: Tag = "div",
  availability = true,
}) => {
  const active = useActiveSection(sections.map((s) => s.id));
  const { t: translate } = useTranslation();

  return (
    <Tag className="ds-page">
      <Toc sections={sections} active={active} availability={availability} />
      <div className="ds-sheet">
        {head}
        {sections.length > 1 && (
          <nav className="ds-strip" aria-label={translate("light.sections")}>
            {sections.map((section, i) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="ds-strip-link"
                aria-current={active === section.id ? "location" : undefined}
              >
                <span className="ds-toc-num">{i + 1}</span>
                {section.title}
              </a>
            ))}
          </nav>
        )}
        {children}
      </div>
    </Tag>
  );
};

export const SheetHead = ({ title, meta, intro, children, back }) => (
  <header className="ds-head">
    {back}
    <h1 className="ds-title">{title}</h1>
    {meta && <p className="ds-meta">{meta}</p>}
    {intro && <p className="ds-intro">{intro}</p>}
    {children}
  </header>
);

export const Section = ({ id, n, title, aside, children, className = "" }) => (
  <section
    id={id}
    className={`ds-sec ${className}`}
    aria-labelledby={`${id}-h`}
  >
    <header className="ds-sec-head">
      <h2 id={`${id}-h`} className="ds-h2">
        {n != null && <span className="ds-num">{n}</span>}
        {title}
      </h2>
      {aside}
    </header>
    {children}
  </section>
);

export const formatDay = (iso, language) => {
  if (!iso) return null;
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(language, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

export const SpecTable = ({ caption, rows, className = "" }) => (
  <table className={`ds-spec ${className}`}>
    {caption && <caption>{caption}</caption>}
    <tbody>
      {rows
        .filter(([, value]) => value)
        .map(([label, value, highlight]) => (
          <tr key={label} className={highlight ? "is-hi" : ""}>
            <th scope="row">{label}</th>
            <td>{value}</td>
          </tr>
        ))}
    </tbody>
  </table>
);

export default Sheet;
