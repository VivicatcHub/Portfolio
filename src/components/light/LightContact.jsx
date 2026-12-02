import { useTranslation } from "react-i18next";
import { ArrowUpRightIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import useData from "./useData";
import Sheet, { SheetHead, Section, Availability } from "./Sheet";

const LightContact = () => {
  const { t: translate } = useTranslation();
  const data = useData();
  const socials = data?.socials || [];
  const email = socials.find((s) => s.link?.startsWith("mailto:"));
  const message = translate("announcement.message", { defaultValue: "" });

  const sections = [
    { id: "coordonnees", title: translate("light.desk.title") },
    message.trim() && {
      id: "disponibilite",
      title: translate("light.availability.title"),
    },
  ].filter(Boolean);

  return (
    <Sheet
      sections={sections}
      availability={false}
      head={
        <SheetHead
          title={translate("contact.title")}
          intro={translate("light.contact.intro")}
        >
          {email && (
            <div className="ds-actions ds-actions--head">
              <a href={email.link} className="ds-btn ds-btn--primary">
                <EnvelopeIcon className="btn-icon" aria-hidden="true" />
                {translate("light.contact.write")}
              </a>
            </div>
          )}
        </SheetHead>
      }
    >
      <Section id="coordonnees" n={1} title={translate("light.desk.title")}>
        <ul className="ds-contacts">
          {socials.map((social) => (
            <li key={social.link}>
              <a
                href={social.link}
                target={social.link.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="ds-contact"
              >
                <span className="ds-contact-label">{social.name}</span>
                <span className="ds-contact-value">{social.value}</span>
                <ArrowUpRightIcon
                  className="ds-contact-arrow"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </Section>
      {sections[1] && (
        <Section
          id="disponibilite"
          n={2}
          title={translate("light.availability.title")}
        >
          <Availability />
        </Section>
      )}
    </Sheet>
  );
};

export default LightContact;
