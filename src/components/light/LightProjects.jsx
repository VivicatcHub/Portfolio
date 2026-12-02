import { useTranslation } from "react-i18next";
import { featuredOnly } from "../projectData";
import useShowAllProjects from "../useShowAllProjects";
import useData from "./useData";
import Sheet, { SheetHead, Section } from "./Sheet";
import { WorksBlock } from "./Works";
import { catalogue, countWorks, yearSpan } from "./sheetData";

const slug = (text, i) =>
  `cat-${i + 1}-${String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

const LightProjects = () => {
  const { t: translate } = useTranslation();
  const data = useData();
  const allGroups = data?.projects || [];
  const [showAll, setShowAll] = useShowAllProjects();
  const featured = featuredOnly(allGroups);
  const groups = (showAll ? allGroups : featured).filter(
    (group) => group.items?.length > 0,
  );
  // Reference numbers stay the same whatever the filter.
  const numbers = catalogue(allGroups);
  const span = yearSpan(groups);
  const sections = groups.map((group, i) => ({
    id: slug(group.category, i),
    title: group.category,
  }));

  return (
    <Sheet
      sections={sections}
      head={
        <SheetHead
          title={translate("light.nav.projects")}
          meta={
            data &&
            [
              translate("light.works.count", { count: countWorks(groups) }),
              span && `${span.from}–${span.to}`,
            ]
              .filter(Boolean)
              .join(" · ")
          }
          intro={translate("light.works.intro")}
        >
          {data && (
            <div
              className="ds-scope"
              role="group"
              aria-label={translate("light.works.scope")}
            >
              {[
                [false, "featured", countWorks(featured)],
                [true, "all", countWorks(allGroups)],
              ].map(([value, key, count]) => (
                <button
                  key={key}
                  type="button"
                  className="ds-scope-btn"
                  aria-pressed={showAll === value}
                  onClick={() => setShowAll(value)}
                >
                  {translate(`light.works.${key}`)}
                  <span className="ds-scope-count">{count}</span>
                </button>
              ))}
            </div>
          )}
        </SheetHead>
      }
    >
      {groups.map((group, i) => (
        <Section
          key={sections[i].id}
          id={sections[i].id}
          n={i + 1}
          title={group.category}
          aside={
            <span className="ds-sec-count">
              {translate("light.works.count", { count: group.items.length })}
            </span>
          }
        >
          <WorksBlock items={group.items} numbers={numbers} />
        </Section>
      ))}
    </Sheet>
  );
};

export default LightProjects;
