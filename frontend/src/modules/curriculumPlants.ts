import type { Chapter, ChapterPart, Lesson } from "./curriculum";

/**
 * Grade 3 Science · Plants
 * 11 Parts, each with an educational summary paragraph combining the script's sentences.
 */

const P = (en: string, ar: string, from: number, serves: string): ChapterPart => ({ title: { en, ar }, from, serves });

export const SC3_PLANTS_PARTS: ChapterPart[] = [
  P("Plants are alive", "النباتات كائنات حية", 0, "Saudi Living things and their needs; Cambridge 3Bp.01–02; Oxford Module 1"),
  P("The parts of a plant", "أجزاء النبات", 1, "Saudi Plants and their parts; Cambridge 3Bs.01; Oxford Module 3; English NC Year 3"),
  P("Leaves make food", "الأوراق تصنع الغذاء", 2, "Saudi Plants and their parts (photosynthesis); Cambridge 3Bs.01; Oxford Module 3"),
  P("Water travels through a plant", "الماء ينتقل داخل النبات", 3, "English NC Year 3 (water moving in plants); Oxford Module 3; Cambridge 3Bs.01"),
  P("What plants need", "ما تحتاجه النباتات", 4, "Saudi Plants and their parts; Cambridge 3Bp.03; Oxford Module 3; English NC Year 3"),
  P("From seed to seedling", "من البذرة إلى البادرة", 5, "Saudi Plant life cycles; Cambridge 3Bs.01; Oxford Module 3"),
  P("Flowers, pollination, fruits and seeds", "الأزهار والتلقيح والثمار والبذور", 6, "Saudi Plant life cycles; English NC Year 3; Cambridge 3Bs.01"),
  P("How seeds travel", "كيف تنتقل البذور", 7, "English NC Year 3 (seed dispersal); Saudi Plant life cycles"),
  P("The whole plant life cycle", "دورة حياة النبات كاملة", 8, "Saudi Plant life cycles (the peach tree); English NC Year 3"),
  P("Young plants look like their parents", "النباتات الصغيرة تشبه آباءها", 9, "Inspire Plant traits; A Closer Look From parents to young"),
  P("Plants built for where they live", "نباتات تناسب أماكن عيشها", 10, "Saudi Unit 2 adaptation; Inspire Survival of organisms"),
];

export const SC3_PLANTS_LESSONS: Lesson[] = [
  {
    id: "sc3-plants-001",
    say: "A plant is a living thing. A bean plant grows taller every day. A plant needs water and air to stay alive. A plant makes its own food, but a camel must find and eat its food. A date palm makes seeds, and a camel has a calf. A young sunflower turns to follow the sun across the sky. A leaf is made of tiny cells that you can see with a microscope. A wooden chair was once part of a living tree. A rock was never alive.",
    question: "Is a plant a living thing, and what does it need to stay alive?",
    answer: "A plant is a living thing that needs water and air to stay alive",
    draw: "a vibrant green bean plant growing tall in a flowerpot on a sunny windowsill, with a golden sunflower turning towards the sun in the background",
    video: "A green bean plant in a pot on a sunny windowsill, its leaves moving gently in a soft breeze as a sunflower turns towards the sun.",
  },
  {
    id: "sc3-plants-002",
    say: "A flowering plant has four main parts: roots, stem, leaves and flowers. The roots of a bean plant grow down into the soil. Roots hold a plant firmly in the ground. Roots soak up water and nutrients from the soil. A stem holds a plant up toward the light. A stem carries water from the roots up to the leaves. The thick stem of a tree is called a trunk. The leaves of a plant make food using sunlight. The flowers of a plant make seeds. A small grass plant and a tall date palm both have roots, a stem and leaves. We eat plant parts: a carrot is a root and spinach is leaves.",
    question: "What are the four main parts of a flowering plant?",
    answer: "Roots, stem, leaves and flowers",
    draw: "a complete botanical cross-section of a healthy flowering plant showing roots spreading in soil, strong green stem, open leaves, and colourful bloom",
    video: "An animated botanical tour of a flourishing plant: roots absorbing moisture from soil, water climbing the stem, and broad green leaves catching sunlight.",
  },
  {
    id: "sc3-plants-003",
    say: "Green leaves use sunlight to make food for the plant. Leaves take in air through tiny holes. Water travels up from the roots into the leaves. Inside a leaf, sunlight, air and water make sugar for food. Making food from sunlight is called photosynthesis. A plant uses the sugar it makes to grow and stay alive. Leaves give out oxygen into the air. People and animals breathe in the oxygen that plants give out.",
    question: "What is making food from sunlight called?",
    answer: "Photosynthesis",
    draw: "a broad vibrant green leaf bathed in golden morning sunlight showing intricate leaf veins and tiny stomata releasing fresh oxygen bubbles",
    video: "A close-up of a sunlit green leaf: sunlight sparkles on the surface, carbon dioxide enters tiny stomata pores, and oxygen drifts into the fresh air.",
  },
  {
    id: "sc3-plants-004",
    say: "A white flower stands in a glass of blue water. After a day in blue water, the petals of a white flower turn blue. Blue water travels up a flower's stem into its petals. Thin tubes inside a stem carry water up the plant. Water leaves a plant through its leaves as invisible water vapour. A plant without water droops and wilts.",
    question: "Why do the petals of a white flower in blue water turn blue?",
    answer: "Blue water travels up the stem into the petals through thin tubes",
    draw: "a transparent cross-section of a plant stem showing clear blue water travelling upward through tubes into leaf veins like a natural straw",
    video: "A celery stalk in red-coloured water showing red liquid rising through microscopic stem tubes all the way into green leaf veins.",
  },
  {
    id: "sc3-plants-005",
    say: "Plants need light, water, air, nutrients, space and the right temperature. A bean plant on a sunny windowsill grows green and strong. A bean plant in a dark cupboard grows pale, thin and weak. A plant needs the right amount of water, not too little and not too much. Too much water can rot a plant's roots. Farmers add compost to the soil to give plants more nutrients. Seedlings planted too close together grow small and weak. A plant left out in freezing cold can die. A plant in burning heat dries out fast. A mint plant in a pot needs water almost every day. A samr tree in the desert lives on very little water. Scientists change only one thing at a time to find out what a plant needs. Two bean plants get the same soil and water, but only one gets light. After two weeks, a bean plant kept in light is greener and stronger than one kept in the dark. A fair test shows that a bean plant needs light to grow well.",
    question: "What do plants need to grow?",
    answer: "Light, water, air, nutrients, space and the right temperature",
    draw: "a thriving garden bed bathed in warm sunlight with well-watered plants, dark rich compost soil with earthworms, and ample space between leafy stems",
    video: "A flourishing vegetable garden: healthy green plants receiving gentle watering under warm sunlight in nutrient-rich compost soil.",
  },
  {
    id: "sc3-plants-006",
    say: "A seed holds a tiny new plant and a store of food. A hard seed coat protects the seed. A seed waits in the soil until it gets water and warmth. A bean seed soaks up water and swells. The seed coat of a swollen bean splits open. A tiny root grows out of a seed first and points down. A green shoot pushes up out of the soil toward the light. Germination is when a seed starts to grow. A young plant with its first leaves is called a seedling. Bean seeds in a warm room sprout faster than bean seeds in a cold fridge. Desert seeds can wait in dry sand for many months until rain falls. After rain, the desert ground turns green with new seedlings.",
    question: "What is it called when a seed starts to grow?",
    answer: "Germination",
    draw: "a cutaway sequence of a bean seed sprouting: the hard coat cracking, white root anchoring downward, and a green shoot rising up towards the sun",
    video: "Time-lapse of a bean seed germinating: moisture cracks the outer coat, a root burrows downward, and a green shoot pushes upward into the light.",
  },
  {
    id: "sc3-plants-007",
    say: "A grown sunflower opens a big yellow flower. Bright petals and sweet nectar attract bees to a flower. A honeybee drinks nectar and gets covered in yellow pollen. A honeybee carries pollen to another flower of the same kind. Moving pollen from flower to flower is called pollination. The wind blows pollen from grass flowers to other grass flowers. Date farmers climb palm trees to pollinate the flowers by hand. After pollination, the petals of a flower dry and fall off. The base of a pollinated flower swells and grows into a fruit. A fruit grows around the seeds and protects them. A peach has one hard stone with a seed inside. A date has one long seed inside. A watermelon has many seeds inside.",
    question: "What is pollination?",
    answer: "Moving pollen from flower to flower",
    draw: "a bright yellow sunflower with a honeybee covered in golden pollen hovering above, and ripe red apples on a branch nearby",
    video: "A honeybee covered in powdery yellow pollen sipping sweet nectar from a flower, then buzzing towards another blossom to pollinate it.",
  },
  {
    id: "sc3-plants-008",
    say: "Seeds need to move away from the parent plant to find space to grow. The wind carries light, fluffy dandelion seeds far away. A coconut can float across the sea and grow on a new beach. Hooked seeds stick to an animal's fur and travel with the animal. Birds eat fruit and drop the seeds far away in their droppings. Some seed pods dry, twist and pop open, flinging seeds out. People carry seeds and plant them in farms and gardens.",
    question: "How do dandelion seeds travel far away?",
    answer: "The wind carries the light, fluffy seeds far away",
    draw: "a fluffy white dandelion head with parachute-like seeds blowing away in a gentle breeze across a grassy meadow",
    video: "A child blowing a round dandelion clock: dozens of fluffy white parachute seeds drift gracefully away across a sunny green meadow.",
  },
  {
    id: "sc3-plants-009",
    say: "A plant's life cycle goes seed, seedling, adult plant, flower, fruit, then seed again. A child plants a peach seed in the soil. A peach seed germinates and grows into a seedling. A peach seedling grows into a young peach tree. After a few years, a young peach tree grows pink flowers. Bees pollinate the pink flowers of a peach tree. Pollinated peach flowers grow into juicy peaches. Each peach holds a seed that can grow into a new peach tree. A bean plant lives for only one growing season. A date palm can live and make dates for many years. All flowering plants grow, make seeds and in the end die.",
    question: "What are the stages of a plant's life cycle?",
    answer: "Seed, seedling, adult plant, flower, fruit, then seed again",
    draw: "a circular life cycle diagram of a fruit tree: seed in soil, small green sprout, blossoming tree with pink flowers, and ripe juicy fruit with seeds",
    video: "A graceful animation of a peach tree life cycle: from a sprouting seed to a flowering tree in spring, ripening sweet peaches, and falling seeds.",
  },
  {
    id: "sc3-plants-010",
    say: "A sunflower seed always grows into a sunflower, never a rose. Seeds from a purple-flowered pea plant often grow into purple-flowered pea plants. Plants grown from the seeds of one parent are not exactly alike. Small differences between plants of the same kind are called variation. The place where a plant grows can change how the plant grows. A sunflower with plenty of water and sun grows taller than a sunflower in dry shade.",
    question: "What are small differences between plants of the same kind called?",
    answer: "Variation",
    draw: "a row of young date palm seedlings growing beside tall mature parent date palms in an oasis showing identical frond shapes",
    video: "A comparison of young date palm seedlings growing next to towering mature date palms in an oasis, inheriting their characteristic long fronds.",
  },
  {
    id: "sc3-plants-011",
    say: "A plant's shape and parts help it survive where it lives. A samr tree's long roots reach water deep under the desert sand. A samr tree has tiny leaves that lose very little water. Sharp thorns help protect a samr tree from hungry animals. A prickly pear cactus stores water in its thick, flat stems. Mangrove trees grow in salty seawater along the Red Sea coast. Mangrove roots poke up out of the mud to take in air. A rice plant would dry up and die in the desert. Each kind of plant grows best in the kind of place it is suited to.",
    question: "How do a samr tree's roots help it live in the desert?",
    answer: "Its long roots reach water deep under the desert sand",
    draw: "a desert landscape with a spiky green cactus and a hardy samr tree growing firmly in golden sand under bright sunny skies",
    video: "A scenic sweep across contrasting Saudi plants: a prickly pear cactus storing water in Taif desert, and green mangrove trees thriving in Red Sea coastal water.",
  },
];

export const SC3_PLANTS: Chapter = {
  id: "sc3-plants",
  title: { en: "Plants", ar: "النباتات" },
  summary: { en: "Plant parts, needs, life cycles and seeds", ar: "أجزاء النبات واحتياجاته ودورة حياته والبذور" },
  lessons: SC3_PLANTS_LESSONS,
  parts: SC3_PLANTS_PARTS,
};
