/**
 * Short real-life video clips for lessons. A lesson with a clip shows it in
 * place of the picture.
 *
 * The clips are the client's Grade 3 videos, one per Part of a chapter
 * ("plants-05" is Plants Part 5). Each Grade 3 lesson is one whole Part, so it
 * gets its own Part's clip; for the demo the other grades reuse the same clips
 * on lessons of the same topic. One file per clip, however many lessons use it.
 * Once every lesson has its own clip they move to cloud storage: made once per
 * lesson, downloaded on first view and kept on the phone.
 */
const CLIPS: Record<string, number> = {
  "plants-01": require("../../assets/videos/plants-01.mp4"),
  "plants-02": require("../../assets/videos/plants-02.mp4"),
  "plants-03": require("../../assets/videos/plants-03.mp4"),
  "plants-04": require("../../assets/videos/plants-04.mp4"),
  "plants-05": require("../../assets/videos/plants-05.mp4"),
  "plants-06": require("../../assets/videos/plants-06.mp4"),
  "plants-07": require("../../assets/videos/plants-07.mp4"),
  "plants-08": require("../../assets/videos/plants-08.mp4"),
  "plants-09": require("../../assets/videos/plants-09.mp4"),
  "plants-10": require("../../assets/videos/plants-10.mp4"),
  "plants-11": require("../../assets/videos/plants-11.mp4"),
  "water-01": require("../../assets/videos/water-01.mp4"),
  "water-02": require("../../assets/videos/water-02.mp4"),
  "water-03": require("../../assets/videos/water-03.mp4"),
  "water-04": require("../../assets/videos/water-04.mp4"),
  "water-05": require("../../assets/videos/water-05.mp4"),
  "water-06": require("../../assets/videos/water-06.mp4"),
  "water-07": require("../../assets/videos/water-07.mp4"),
  "water-08": require("../../assets/videos/water-08.mp4"),
  "water-09": require("../../assets/videos/water-09.mp4"),
  "water-10": require("../../assets/videos/water-10.mp4"),
  "matter-01": require("../../assets/videos/matter-01.mp4"),
  "matter-02": require("../../assets/videos/matter-02.mp4"),
  "matter-03": require("../../assets/videos/matter-03.mp4"),
  "matter-04": require("../../assets/videos/matter-04.mp4"),
  "matter-05": require("../../assets/videos/matter-05.mp4"),
  "matter-06": require("../../assets/videos/matter-06.mp4"),
  "matter-07": require("../../assets/videos/matter-07.mp4"),
  "matter-08": require("../../assets/videos/matter-08.mp4"),
  "matter-09": require("../../assets/videos/matter-09.mp4"),
  "matter-10": require("../../assets/videos/matter-10.mp4"),
  "light-01": require("../../assets/videos/light-01.mp4"),
  "light-02": require("../../assets/videos/light-02.mp4"),
  "light-03": require("../../assets/videos/light-03.mp4"),
  "light-04": require("../../assets/videos/light-04.mp4"),
  "light-05": require("../../assets/videos/light-05.mp4"),
  "light-06": require("../../assets/videos/light-06.mp4"),
  "light-07": require("../../assets/videos/light-07.mp4"),
  "light-08": require("../../assets/videos/light-08.mp4"),
  "light-09": require("../../assets/videos/light-09.mp4"),
  "light-10": require("../../assets/videos/light-10.mp4"),
  // Material Properties clips keep the client's numbering (1–12), not the app's 5 parts
  "materials-01": require("../../assets/videos/materials-01.mp4"),
  "materials-04": require("../../assets/videos/materials-04.mp4"),
  "materials-05": require("../../assets/videos/materials-05.mp4"),
  "materials-06": require("../../assets/videos/materials-06.mp4"),
  "materials-07": require("../../assets/videos/materials-07.mp4"),
  "materials-08": require("../../assets/videos/materials-08.mp4"),
  "materials-09": require("../../assets/videos/materials-09.mp4"),
};

const two = (n: number) => String(n).padStart(2, "0");
const three = (n: number) => String(n).padStart(3, "0");
const partsOf = (chapter: string, clip: string, parts: number) =>
  Object.fromEntries(Array.from({ length: parts }, (_, i) => [`${chapter}-${three(i + 1)}`, `${clip}-${two(i + 1)}`]));

/** Which clip each lesson shows (lesson id -> clip). */
const LESSON_CLIP: Record<string, string> = {
  // Grade 3: every Part of the chapter, its own clip
  ...partsOf("sc3-plants", "plants", 11),
  ...partsOf("sc3-water", "water", 10),
  ...partsOf("sc3-matter", "matter", 10),
  ...partsOf("sc3-light", "light", 10),
  "sc3-materials-001": "materials-04", // properties
  "sc3-materials-002": "materials-05", // just right for the job
  "sc3-materials-003": "materials-06", // magnets
  "sc3-materials-004": "materials-08", // separating mixtures
  "sc3-materials-005": "materials-01", // observing and measuring

  // Grade 1 (lessons there are one sentence; ids are "<chapter>-<place>", see curriculum.ts).
  // The clips sit on a chapter's first lessons where the topic fits, so they show at once.
  "sc1-plants-001": "plants-07", // Flowering plants have seeds and flowers
  "sc1-plants-003": "plants-02", // A tree has a strong trunk
  "sc1-plants-005": "plants-03", // A green leaf makes food
  "sc1-plants-007": "plants-06", // A seed grows into a plant
  "sc1-plants-016": "plants-05", // Plants need water to grow
  "sc1-sky-001": "light-02", // The sun shines brightly in the daytime sky
  "sc1-sky-002": "water-04", // White fluffy clouds float in the sky
  "sc1-sky-003": "matter-06", // Rain falls from grey clouds
  "sc1-sky-004": "light-08", // A colourful rainbow appears after the rain
  // Grade 2
  "sc2-living-001": "plants-01", // A dog is a living thing
  "sc2-living-003": "plants-03", // A tree grows and breathes
  "sc2-plantparts-001": "plants-02", // Roots anchor the plant firmly in soil
  "sc2-plantparts-004": "plants-04", // The stem carries water to the leaves
  "sc2-plantparts-005": "plants-03", // Leaves make food using sunlight
  "sc2-plantparts-007": "plants-07", // Flowers produce seeds and fruits
  "sc2-plantparts-011": "plants-09", // Seeds grow into brand new plants
  "sc2-plantparts-033": "plants-08", // A dandelion seed floats with a tiny parachute
  "sc2-materials-001": "materials-01", // A wooden chair is strong and sturdy
  "sc2-materials-002": "materials-04", // A metal spoon is shiny and hard
  "sc2-materials-003": "light-04", // A glass cup is transparent and smooth
  "sc2-materials-040": "matter-07", // We choose materials based on their properties
  // Grade 4
  "sc4-magnets-001": "matter-08", // A magnet attracts iron and steel objects
  "sc4-magnets-002": "materials-06", // Magnets have two poles called North and South
  "sc4-magnets-003": "materials-09", // Opposite poles attract each other together
  "sc4-magnets-004": "materials-07", // Similar like poles repel and push apart
  // Grade 5
  "sc5-environment-001": "plants-03", // Trees absorb carbon dioxide and release fresh oxygen
  "sc5-environment-003": "water-09", // Plastic trash in rivers causes water pollution
  "sc5-environment-005": "plants-06", // Planting young saplings restores green cover
  "sc5-environment-006": "water-10", // Turning off running water taps saves precious freshwater
  "sc5-environment-027": "water-08", // Rainwater harvesting collects clean rain
  "sc5-electricity-009": "light-10", // Solar panels convert sunlight into electricity
  "sc5-space-001": "light-02", // The sun is a giant glowing star
  "sc5-space-031": "light-03", // Light from the sun takes about eight minutes to reach Earth
};

/**
 * The lesson whose words a lesson's clip says: the Grade 3 lesson the clip was
 * made for ("sc1-plants-016" plays plants-05, which says "sc3-plants-005").
 * The lesson itself when the clip is its own or has no Grade 3 lesson.
 */
export function clipScriptLesson(lessonId: string | undefined): string | undefined {
  const clip = lessonId ? LESSON_CLIP[lessonId] : undefined;
  if (!clip) return lessonId;
  const own = Object.keys(LESSON_CLIP).find((id) => id.startsWith("sc3-") && LESSON_CLIP[id] === clip);
  return own ?? lessonId;
}

/** The clip for a lesson, if it has one. */
export function lessonVideo(lessonId: string | undefined): number | null {
  const clip = lessonId ? LESSON_CLIP[lessonId] : undefined;
  return (clip && CLIPS[clip]) || null;
}
