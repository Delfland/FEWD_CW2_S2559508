import {
  faBolt,
  faClipboardCheck,
  faJetFighterUp,
  faTrophy,
  faWorm,
} from "@fortawesome/free-solid-svg-icons";

export const achievementIcons = {
  "clipboard-check": faClipboardCheck,
  trophy: faTrophy,
  "jet-fighter-up": faJetFighterUp,
  worm: faWorm,
  bolt: faBolt,
};

export const highestAchievementLevels = (achievements) => {
  const levelOrder = { Emerald: 1, Sapphire: 2, Amethyst: 3 };
  const highestByName = new Map();

  achievements.forEach((achievement) => {
    const current = highestByName.get(achievement.name);
    if (
      !current ||
      levelOrder[achievement.level] > levelOrder[current.level]
    ) {
      highestByName.set(achievement.name, achievement);
    }
  });

  return [...highestByName.values()];
};
