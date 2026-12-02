import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import useSkillLabels from "../skillI18n";
import {
  aiTagOf,
  byBeginDesc,
  mediumOf,
  workPath,
  yearLabel,
} from "./sheetData";

export const AiStamp = ({ tag }) => {
  const labels = useSkillLabels();
  if (!tag) return null;
  return (
    <span
      className={`ds-stamp ${tag === "With AI" ? "is-with" : "is-without"}`}
    >
      {labels.name(tag)}
    </span>
  );
};

const teamLabel = (work, translate) => {
  if (work.personCount > 1)
    return translate("projectCard.people", { count: work.personCount });
  if (work.personCount === 1) return translate("projectCard.solo");
  return null;
};

const stackLine = (work, labels, translate, max = 3) => {
  if (work.subProjects)
    return translate("light.cartel.series", { count: work.subProjects.length });
  const medium = mediumOf(work, max);
  return [
    medium.names.map((name) => labels.name(name)).join(", "),
    medium.rest > 0 && translate("light.cartel.more", { count: medium.rest }),
  ]
    .filter(Boolean)
    .join(" ");
};

export const Figure = ({ work, number, eager = false, as: Title = "h3" }) => {
  const { t: translate } = useTranslation();
  const labels = useSkillLabels();
  const year = yearLabel(work, translate("light.cartel.inProgress"));
  const team = teamLabel(work, translate);

  return (
    <Link to={workPath(work)} className="ds-fig">
      <span className="ds-fig-img">
        <img src={work.cover} alt="" loading={eager ? "eager" : "lazy"} />
      </span>
      <span className="ds-fig-cap">
        <span className="ds-fig-top">
          <Title className="ds-fig-title">{work.name}</Title>
          <AiStamp tag={aiTagOf(work)} />
        </span>
        <span className="ds-fig-meta">
          {[year, team].filter(Boolean).join(" · ")}
        </span>
        <span className="ds-fig-stack">
          {stackLine(work, labels, translate)}
        </span>
        {number && (
          <span className="ds-fig-ref">
            {translate("light.cartel.ref", { n: number })}
          </span>
        )}
      </span>
    </Link>
  );
};

export const ProjectTable = ({ works, numbers }) => {
  const { t: translate } = useTranslation();
  const labels = useSkillLabels();

  return (
    <div className="ds-table" role="table">
      <div className="ds-tr ds-tr--head" role="row">
        <span role="columnheader">{translate("light.checklist.no")}</span>
        <span role="columnheader">{translate("light.checklist.title")}</span>
        <span role="columnheader">{translate("light.checklist.year")}</span>
        <span role="columnheader">{translate("light.checklist.stack")}</span>
        <span role="columnheader">{translate("light.checklist.ai")}</span>
      </div>
      {works.map((work) => (
        <div key={work.id} className="ds-tr" role="row">
          <span role="cell" className="ds-td-ref">
            {numbers[work.id]}
          </span>
          <span role="cell" className="ds-td-name">
            <Link to={workPath(work)} className="ds-row-link">
              {work.name}
            </Link>
            {work.company && <span className="ds-td-sub">{work.company}</span>}
          </span>
          <span role="cell" className="ds-td-year">
            {yearLabel(work, translate("light.cartel.inProgress"))}
          </span>
          <span role="cell" className="ds-td-stack">
            {stackLine(work, labels, translate)}
          </span>
          <span role="cell" className="ds-td-ai">
            <AiStamp tag={aiTagOf(work)} />
            <ArrowRightIcon className="ds-row-arrow" aria-hidden="true" />
          </span>
        </div>
      ))}
    </div>
  );
};

// Projects with a screenshot become figures, the others go in the table.
export const WorksBlock = ({ items, numbers }) => {
  const sorted = byBeginDesc(items);
  const figures = sorted.filter((work) => work.cover);
  const listed = sorted.filter((work) => !work.cover);

  return (
    <>
      {figures.length > 0 && (
        <div className="ds-figs">
          {figures.map((work) => (
            <Figure key={work.id} work={work} number={numbers[work.id]} />
          ))}
        </div>
      )}
      {listed.length > 0 && <ProjectTable works={listed} numbers={numbers} />}
    </>
  );
};
