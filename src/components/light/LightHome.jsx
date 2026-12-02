import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import useData from "./useData";
import Sheet, { Section, SpecTable, formatDay } from "./Sheet";
import { Figure } from "./Works";
import ChronologyAxis from "./ChronologyAxis";
import { announcement } from "../../announcement";
import { buildSkills } from "../buildSkills";
import useSkillLabels from "../skillI18n";
import { currentRoleIndex } from "../experienceGroups";
import { sortValue } from "../dateUtils";
import {
  AI_TAGS,
  allWorks,
  byBeginDesc,
  catalogue,
  countWorks,
  usageCounts,
  yearSpan,
} from "./sheetData";

const SELECTED = 6;

const currentRole = (xp) =>
  xp.roles?.length ? xp.roles[currentRoleIndex(xp.roles)].title : xp.xp;

const MoreLink = ({ to, children }) => (
  <Link to={to} className="ds-more">
    {children}
    <ArrowRightIcon className="btn-icon" aria-hidden="true" />
  </Link>
);

const LightHome = () => {
  const { t: translate, i18n } = useTranslation();
  const data = useData();
  const labels = useSkillLabels();

  const groups = data?.projects || [];
  const numbers = catalogue(groups);
  const span = yearSpan(groups);
  const total = countWorks(groups);
  const socials = data?.socials || [];
  const email = socials.find((s) => s.link?.startsWith("mailto:"));
  const github = socials.find((s) => /github\.com/.test(s.link || ""));
  const xps = data?.experiences || [];
  const school = xps.find((xp) => xp.type === "academic");
  const message = translate("announcement.message", { defaultValue: "" });
  const available = announcement.enabled && message.trim();

  const covered = byBeginDesc(
    allWorks(groups).filter((work) => work.cover && !work.subProjects),
  );
  const selected = [
    ...covered.filter((work) => work.important),
    ...covered.filter((work) => !work.important),
  ].slice(0, SELECTED);

  const highlights = [
    span && translate("light.home.projectsCount", { count: total, ...span }),
    ...[...xps]
      .filter((xp) => xp.type !== "academic")
      .sort((a, b) => sortValue(b.startDate) - sortValue(a.startDate))
      .slice(0, 3)
      .map((xp) => `${currentRole(xp)} · ${xp.company}`),
  ].filter(Boolean);

  const counts = data ? usageCounts(data.projects) : {};
  const keys = data
    ? Object.values(buildSkills(data))
        .flat()
        .filter((skill) => skill.important && !AI_TAGS.includes(skill.name))
        .sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0))
    : [];

  const sections = [
    { id: "apercu", title: translate("light.home.overview") },
    selected.length > 0 && {
      id: "projets",
      title: translate("light.home.selected"),
    },
    xps.length > 0 && {
      id: "chronologie",
      title: translate("light.chronology.title"),
    },
    keys.length > 0 && {
      id: "technos",
      title: translate("light.home.keyTechniques"),
    },
    { id: "contact", title: translate("light.nav.contact") },
  ].filter(Boolean);
  const n = (id) => sections.findIndex((s) => s.id === id) + 1;

  return (
    <Sheet sections={sections} availability={false}>
      <section
        id="apercu"
        className="ds-sec ds-overview"
        aria-labelledby="apercu-h"
      >
        <div className="ds-overview-main">
          <h1 id="apercu-h" className="ds-name">
            {translate("home.name")}
          </h1>
          <p className="ds-role">{translate("home.xp")}</p>
          <p className="ds-lead">{translate("light.home.statement")}</p>
          {highlights.length > 0 && (
            <ul
              className="ds-bullets"
              aria-label={translate("light.home.highlights")}
            >
              {highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="ds-overview-side">
          <SpecTable
            caption={
              available
                ? translate("light.welcome.title")
                : translate("light.availability.title")
            }
            rows={[
              [
                translate("light.availability.start"),
                available && (
                  <span className="mono">
                    {formatDay(announcement.start, i18n.language)}
                  </span>
                ),
              ],
              [
                translate("light.availability.end"),
                available && (
                  <span className="mono">
                    {formatDay(announcement.end, i18n.language)}
                  </span>
                ),
              ],
              [
                translate("light.availability.school"),
                school &&
                  `${school.company} · ${school.startDate} – ${school.endDate}`,
              ],
              [
                translate("light.availability.email"),
                email && <a href={email.link}>{email.value}</a>,
              ],
            ]}
          />
          <div className="ds-actions">
            <Link to="contact" className="ds-btn ds-btn--primary">
              {translate("home.contact")}
              <ArrowRightIcon className="btn-icon" aria-hidden="true" />
            </Link>
            {github && (
              <a
                href={github.link}
                target="_blank"
                rel="noreferrer"
                className="ds-btn"
              >
                {github.name}
                <ArrowUpRightIcon className="btn-icon" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      {selected.length > 0 && (
        <Section
          id="projets"
          n={n("projets")}
          title={translate("light.home.selected")}
          aside={
            <MoreLink to="projects">
              {translate("light.home.allWorks", { count: total })}
            </MoreLink>
          }
        >
          <div className="ds-figs">
            {selected.map((work, i) => (
              <Figure
                key={work.id}
                work={work}
                number={numbers[work.id]}
                eager={i < 3}
              />
            ))}
          </div>
        </Section>
      )}

      {xps.length > 0 && (
        <Section
          id="chronologie"
          n={n("chronologie")}
          title={translate("light.chronology.title")}
          aside={
            <MoreLink to="experiences">
              {translate("light.home.fullChronology")}
            </MoreLink>
          }
        >
          <ChronologyAxis experiences={xps} compact />
        </Section>
      )}

      {keys.length > 0 && (
        <Section
          id="technos"
          n={n("technos")}
          title={translate("light.home.keyTechniques")}
          aside={
            <MoreLink to="skills">
              {translate("light.home.allTechniques")}
            </MoreLink>
          }
        >
          <ul className="ds-keys">
            {keys.map((skill) => (
              <li key={skill.name}>
                <span>{labels.name(skill.name)}</span>
                <span className="ds-leader" aria-hidden="true" />
                <span className="ds-count">{counts[skill.name] || "—"}</span>
              </li>
            ))}
          </ul>
          <p className="ds-note">{translate("light.home.keysNote")}</p>
        </Section>
      )}

      <Section
        id="contact"
        n={n("contact")}
        title={translate("light.nav.contact")}
        aside={<MoreLink to="contact">{translate("light.desk.all")}</MoreLink>}
      >
        <SpecTable
          className="ds-spec--wide"
          rows={socials.map((social) => [
            social.name,
            <a
              href={social.link}
              target={social.link.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
            >
              {social.value}
            </a>,
          ])}
        />
      </Section>
    </Sheet>
  );
};

export default LightHome;
