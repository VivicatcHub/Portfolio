import { useTranslation } from "react-i18next";
import useData from "./useData";
import Sheet, { SheetHead, Section } from "./Sheet";
import { SkillIcon } from "../SkillReactIcons";
import { buildSkills } from "../buildSkills";
import useSkillLabels from "../skillI18n";
import { usageCounts } from "./sheetData";

const LightSkills = () => {
  const { t: translate } = useTranslation();
  const data = useData();
  const labels = useSkillLabels();
  const skills = data ? buildSkills(data) : {};
  const counts = data ? usageCounts(data.projects) : {};
  const total = Object.values(skills).reduce((n, list) => n + list.length, 0);
  const entries = Object.entries(skills).filter(([, items]) => items.length);
  const sections = entries.map(([category], i) => ({
    id: `technos-${i + 1}`,
    title: labels.category(category),
  }));

  return (
    <Sheet
      sections={sections}
      head={
        <SheetHead
          title={translate("light.nav.skills")}
          meta={data && translate("light.techniques.count", { count: total })}
          intro={translate("light.techniques.intro")}
        >
          <p className="ds-legend">
            <span className="ds-key-mark" aria-hidden="true" />
            {translate("light.techniques.key")}
          </p>
        </SheetHead>
      }
    >
      {entries.map(([category, items], i) => (
        <Section
          key={category}
          id={sections[i].id}
          n={i + 1}
          title={sections[i].title}
          aside={
            <span className="ds-sec-count">
              {translate("light.techniques.count", { count: items.length })}
            </span>
          }
        >
          <ul className="ds-index">
            {[...items]
              .sort(
                (a, b) =>
                  Number(b.important) - Number(a.important) ||
                  (counts[b.name] || 0) - (counts[a.name] || 0),
              )
              .map((skill) => (
                <li
                  key={skill.name}
                  className={`ds-index-row ${skill.important ? "is-key" : ""}`}
                >
                  <SkillIcon name={skill.name} size={16} />
                  <span className="ds-index-name">
                    {labels.name(skill.name)}
                    {skill.important && (
                      <span className="sr-only">
                        {" "}
                        ({translate("light.techniques.key")})
                      </span>
                    )}
                  </span>
                  <span className="ds-leader" aria-hidden="true" />
                  <span
                    className="ds-count"
                    title={translate("light.works.count", {
                      count: counts[skill.name] || 0,
                    })}
                  >
                    {counts[skill.name] || "—"}
                  </span>
                </li>
              ))}
          </ul>
        </Section>
      ))}
    </Sheet>
  );
};

export default LightSkills;
