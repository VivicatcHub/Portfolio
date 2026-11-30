import { byDateDesc, sortValue } from "./dateUtils";

const sortByStartDate = byDateDesc("startDate");

export const EXPERIENCE_TYPES = ["academic", "professional", "associative"];

const typeOf = (xp) =>
  EXPERIENCE_TYPES.includes(xp.type) ? xp.type : "professional";

export const groupExperiences = (xps = []) =>
  EXPERIENCE_TYPES.map((type) => ({
    type,
    items: sortByStartDate(xps.filter((xp) => typeOf(xp) === type)),
  })).filter((group) => group.items.length > 0);

const todayValue = () => {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
};

// Index of the most recent role that has already started (the current one),
// falling back to the first role when none has started yet.
export const currentRoleIndex = (roles = []) => {
  const today = todayValue();
  let index = 0;
  roles.forEach((role, i) => {
    if (sortValue(role.startDate) <= today) index = i;
  });
  return index;
};
