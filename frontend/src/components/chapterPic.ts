import type { Chapter, SubjectId } from "../modules/curriculum";

// a 3D picture for each chapter card, from the words in its id or title
// (Microsoft Fluent Emoji 3D, MIT licence, in assets/emoji)
const PIC: Record<string, number> = {
  package: require("../../assets/emoji/package.png"),
  pottedplant: require("../../assets/emoji/pottedplant.png"),
  leaf: require("../../assets/emoji/leaf.png"),
  herb: require("../../assets/emoji/herb.png"),
  dog: require("../../assets/emoji/dog.png"),
  rainbow: require("../../assets/emoji/rainbow.png"),
  running: require("../../assets/emoji/running.png"),
  star: require("../../assets/emoji/star.png"),
  apple: require("../../assets/emoji/apple.png"),
  writing: require("../../assets/emoji/writing.png"),
  book: require("../../assets/emoji/book.png"),
  seedling: require("../../assets/emoji/seedling.png"),
  island: require("../../assets/emoji/island.png"),
  cricket: require("../../assets/emoji/cricket.png"),
  paws: require("../../assets/emoji/paws.png"),
  heart: require("../../assets/emoji/heart.png"),
  cloud: require("../../assets/emoji/cloud.png"),
  droplet: require("../../assets/emoji/droplet.png"),
  bulb: require("../../assets/emoji/bulb.png"),
  testtube: require("../../assets/emoji/testtube.png"),
  fire: require("../../assets/emoji/fire.png"),
  rock: require("../../assets/emoji/rock.png"),
  magnet: require("../../assets/emoji/magnet.png"),
  voltage: require("../../assets/emoji/voltage.png"),
  globe: require("../../assets/emoji/globe.png"),
  slide: require("../../assets/emoji/slide.png"),
  speaker: require("../../assets/emoji/speaker.png"),
  recycle: require("../../assets/emoji/recycle.png"),
  magnifier: require("../../assets/emoji/magnifier.png"),
  numbers: require("../../assets/emoji/numbers.png"),
  plus: require("../../assets/emoji/plus.png"),
  minus: require("../../assets/emoji/minus.png"),
  multiply: require("../../assets/emoji/multiply.png"),
  divide: require("../../assets/emoji/divide.png"),
  pizza: require("../../assets/emoji/pizza.png"),
  diamond: require("../../assets/emoji/diamond.png"),
  money: require("../../assets/emoji/money.png"),
  clock: require("../../assets/emoji/clock.png"),
  ruler: require("../../assets/emoji/ruler.png"),
  chart: require("../../assets/emoji/chart.png"),
  bluebook: require("../../assets/emoji/bluebook.png"),
  microscope: require("../../assets/emoji/microscope.png"),
};
const CHAPTER_PIC: [RegExp, string][] = [
  [/preposition|position/, "package"],
  [/naming|noun/, "dog"],
  [/colou?r/, "rainbow"],
  [/action|verb/, "running"],
  [/describ|adjective/, "star"],
  [/plural/, "apple"],
  [/sentence|grammar/, "writing"],
  [/story|read/, "book"],
  [/plant|leaf|seed/, "pottedplant"],
  [/habitat|home/, "island"],
  [/food ?chain|foodchain/, "cricket"],
  [/adaptation|classif|animal|living/, "paws"],
  [/body|heart|lung|digest/, "heart"],
  [/sky|weather|season|air/, "cloud"],
  [/water/, "droplet"],
  [/light|shadow/, "bulb"],
  [/matter|material/, "testtube"],
  [/heat/, "fire"],
  [/soil|rock|fossil/, "rock"],
  [/magnet/, "magnet"],
  [/electric/, "voltage"],
  [/space|sun|earth|moon|solar/, "globe"],
  [/force|friction|motion/, "slide"],
  [/sound/, "speaker"],
  [/environment|recycl/, "recycle"],
  [/investigat|data/, "magnifier"],
  [/count|number/, "numbers"],
  [/add|plus|sum/, "plus"],
  [/subtract|minus/, "minus"],
  [/multipl|times/, "multiply"],
  [/divi|share/, "divide"],
  [/fraction|part|half/, "pizza"],
  [/shape|geometr/, "diamond"],
  [/money|price|cost|unitary/, "money"],
  [/time|clock/, "clock"],
  [/measure|length|weight|speed/, "ruler"],
  [/graph|chart/, "chart"],
];
const SUBJECT_PIC: Record<SubjectId, string> = { english: "bluebook", math: "numbers", science: "microscope" };

// a smaller mark for the header and the sentence card, where it differs from the card picture
const ICON_FOR: Record<string, string> = { pottedplant: "leaf" };

/** The chapter's small mark (a leaf for a plants chapter). */
export function chapterIcon(c: Chapter, subject: SubjectId): number {
  const words = `${c.id} ${c.title.en}`.toLowerCase();
  const key = CHAPTER_PIC.find(([re]) => re.test(words))?.[1] ?? SUBJECT_PIC[subject];
  return PIC[ICON_FOR[key] ?? key];
}

/** Decoration: a sprig of leaves. */
export const HERB_PIC = PIC.herb;

export function chapterPic(c: Chapter, subject: SubjectId): number {
  const words = `${c.id} ${c.title.en}`.toLowerCase();
  return PIC[CHAPTER_PIC.find(([re]) => re.test(words))?.[1] ?? SUBJECT_PIC[subject]];
}
