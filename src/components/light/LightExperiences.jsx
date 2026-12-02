import { useState } from "react";
import { useTranslation } from "react-i18next";
import useData from "./useData";
import useSkillLabels from "../skillI18n";
import { parseDateParts, sortValue } from "../dateUtils";
import Sheet, { SheetHead, Section } from "./Sheet";
import ChronologyAxis from "./ChronologyAxis";
import { currentRoleIndex } from "../experienceGroups";

const flattenSkills = (skills = {}) => [
  ...new Set(
    Object.values(skills).flatMap((group) => Object.values(group).flat()),
  ),
];

const XpRoles = ({ roles }) => {
  const { t: translate } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = currentRoleIndex(roles);
  const shown = open
    ? roles.map((role, i) => [role, i])
    : [[roles[current], current]];

  return (
    <>
      <ol className="xp-roles">
        {shown.map(([role, i]) => (
          <li key={i} className={open && i === current ? "is-current" : ""}>
            <span className="xp-role">{role.title}</span>
            <span className="xp-role-dates">
              {role.startDate} – {role.endDate}
            </span>
          </li>
        ))}
      </ol>
      {roles.length > 1 && (
        <button
          type="button"
          className="xp-roles-toggle"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open
            ? translate("experiences.lessRoles")
            : translate("experiences.allRoles", { count: roles.length })}
        </button>
      )}
    </>
  );
};

const yearOf = (str) => parseDateParts(str)?.y ?? null;

const LightExperiences = () => {
  const { t: translate } = useTranslation();
  const data = useData();
  const labels = useSkillLabels();
  const xps = data?.experiences || [];
  const thisYear = new Date().getFullYear();

  const starts = xps.map((xp) => yearOf(xp.startDate)).filter(Boolean);
  const ends = xps.map((xp) => yearOf(xp.endDate)).filter(Boolean);
  const from = starts.length ? Math.min(...starts) : thisYear;
  const to = Math.max(thisYear, ...ends);

  const years = Array.from({ length: to - from + 1 }, (_, i) => from + i)
    .map((year) => ({
      year,
      begun: xps
        .filter((xp) => yearOf(xp.startDate) === year)
        .sort((a, b) => sortValue(a.startDate) - sortValue(b.startDate)),
      ended: xps.filter((xp) => yearOf(xp.endDate) === year),
    }))
    .filter((row) => row.begun.length > 0 || row.ended.length > 0);

  const sections = [
    { id: "chronologie", title: translate("light.experiences.timeline") },
    ...years.map(({ year }) => ({ id: `annee-${year}`, title: String(year) })),
  ];

  return (
    <Sheet
      sections={sections}
      head={
        <SheetHead
          title={translate("light.nav.experiences")}
          meta={xps.length > 0 && `${from}–${to}`}
        />
      }
    >
      <Section
        id="chronologie"
        n={1}
        title={translate("light.experiences.timeline")}
      >
        <ChronologyAxis experiences={xps} />
      </Section>

      {years.map(({ year, begun, ended }, yi) => (
        <Section
          key={year}
          id={`annee-${year}`}
          n={yi + 2}
          title={String(year)}
          className={`ds-year ${year > thisYear ? "is-future" : ""}`}
        >
          {begun.map((xp) => {
            const skills = flattenSkills(xp.skills);
            const type = xp.type || "professional";
            return (
              <article key={xp.id || xp.company} className="xp">
                <div className="xp-head">
                  <h3 className="xp-org">{xp.company}</h3>
                  <p className="xp-period">
                    <span className={`xp-type xp-type--${type}`}>
                      {translate(`experiences.categories.${type}`)}
                    </span>
                    <span className="xp-dates">
                      {xp.startDate} – {xp.endDate}
                    </span>
                  </p>
                </div>
                {xp.roles?.length ? (
                  <XpRoles roles={xp.roles} />
                ) : (
                  <p className="xp-role">{xp.xp}</p>
                )}
                {xp.description && <p className="xp-desc">{xp.description}</p>}
                {skills.length > 0 && (
                  <div className="xp-skills">
                    <h4 className="xp-skills-title">
                      {translate("experiences.skillsLabel")}
                    </h4>
                    <ul>
                      {skills.map((name) => (
                        <li key={name} className="ds-chip">
                          {labels.name(name)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
          {ended.length > 0 && (
            <ul className="year-ends">
              {ended.map((xp) => (
                <li key={xp.id || xp.company}>
                  {translate(
                    year > thisYear
                      ? "light.chronology.endsPlanned"
                      : "light.chronology.ends",
                    { name: xp.company, date: xp.endDate },
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>
      ))}
    </Sheet>
  );
};

export default LightExperiences;
