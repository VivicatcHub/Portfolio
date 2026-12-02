import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useData from "./useData";
import Sheet, { SheetHead } from "./Sheet";
import BackLink from "./BackLink";
import { WorksBlock } from "./Works";
import { catalogue, yearLabel } from "./sheetData";
import { findBundle } from "../projectLookup";

const LightProjectBundle = () => {
  const { bundleId } = useParams();
  const { t: translate } = useTranslation();
  const data = useData();

  if (!data) return <div className="ds-page" />;

  const found = findBundle(data.projects || [], bundleId);
  const back = (
    <BackLink
      to="/pro/projects"
      label={translate("projectCard.backToProjects")}
    />
  );

  if (!found) {
    return (
      <Sheet
        head={
          <SheetHead back={back} title={translate("projectCard.notFound")} />
        }
      />
    );
  }

  const { bundle, category } = found;
  const numbers = catalogue(data.projects);

  return (
    <Sheet
      head={
        <SheetHead
          back={back}
          title={bundle.name}
          meta={[
            translate("light.cartel.series", {
              count: bundle.subProjects.length,
            }),
            yearLabel(bundle, translate("light.cartel.inProgress")),
            bundle.company || category,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      }
    >
      <div className="ds-sec">
        <WorksBlock items={bundle.subProjects || []} numbers={numbers} />
      </div>
    </Sheet>
  );
};

export default LightProjectBundle;
