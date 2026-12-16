# BloomLearn — AI-Powered Multimodal Educational Learning Platform

> **Tagline:** Transforming early learning through speech, interactive visual scenes, and AI-powered educational video storytelling.

---

## 1. Executive Summary & Overview

**BloomLearn** is a next-generation interactive EdTech application built with React Native and Expo. It bridges early childhood literacy, science, and mathematics with generative AI and assistive communication (AAC). 

Designed for young learners, classrooms, and children with diverse learning needs, BloomLearn transforms spoken or written sentences into **interactive on-device visual scenes**, **storybook illustrations**, and **video-ready animated lesson clips**.

---

## 2. The Evolution: V1 vs V2

| Feature / Dimension | Version 1.0 (Initial Prototype) | Version 2.0 (Current Platform) |
| :--- | :--- | :--- |
| **Core Concept** | Simple "Picture Talk" — say a sentence and see a picture. | **Multimodal Educational Ecosystem** — interactive curriculum, visual counting, Q&A, and video-ready storytelling. |
| **Visual Output** | Basic static 2D pictograms based on isolated spatial keywords. | **Dual Visual Intelligence + Video Prompts**: On-device ARASAAC scene stage, realistic storybook art, and cinematic AI video prompts. |
| **Curriculum & Scope** | Limited isolated sample sentences with no structured grade levels. | **Full Standard-Aligned Curriculum (Grades 1–5)** covering Science, Math, and English across Saudi MOE, Cambridge, Oxford & McGraw-Hill. |
| **Content Depth** | Disjointed single sentences. | **Cohesive Multi-Sentence Paragraph Lessons** with structured parts, concept reinforcement, and pedagogical pacing. |
| **Interactivity** | Display only (read sentence -> show image). | **Active Recall Comprehension**: Every lesson features targeted Q&A, answer revelation, and interactive counting manipulation. |
| **Video Readiness** | None (images only). | **Production-Ready AI Video Generation Scripts** with cinematic camera directions, macro views, and child-safe standards. |
| **Language Support** | Basic English. | **Full Bilingual Support (English & Arabic)** with right-to-left (RTL) localization and regional cultural contexts. |
| **Child Safety & Control**| Unrestricted open screen. | **Parent / Teacher Lock Gate (4-Digit PIN)**, strictly moderated child-safe prompts, and privacy-first architecture. |

---

## 3. The Video Feature: Video-Ready Learning Engine

One of BloomLearn's major competitive edges is its **Video-Ready AI Curriculum Engine**. The app is engineered not just for static image rendering, but as a live storyboard generator for next-generation AI video models (such as Sora, Runway Gen-3, Luma Dream Machine, Kling, and Pika).

### How the Video Engine Works:
- **Cinematic Visual Prompts (`video` field):** Every lesson and sub-topic contains a carefully calibrated, high-definition prompt designed specifically for text-to-video generators.
- **Camera & Motion Directives:** Prompts explicitly describe camera angles (aerial drone sweeps, macro cutaways, slow pans, time-lapses) and natural physical motions (water flowing, seedling sprouting, animals swimming).
- **Cutaway & Scientific Perspectives:** Visualizes abstract science concepts that cannot be seen with the naked eye:
  - Underground cutaways showing roots drinking water and earthworms tunneling through topsoil.
  - Chest x-ray animations showing human lungs absorbing oxygen.
  - Jar settling tests showing soil separation into layers.
  - Molecular / droplet views of evaporation and water cycles.
- **Child-Safe Guardrails:** 
  - Predators stalk, chase, or observe — no scenes ever show violence or injury.
  - Calm, focused pacing with zero visual sensory overload.
  - Scientific accuracy paired with uplifting educational aesthetics.

---

## 4. Curriculum Architecture & Grade Coverage

BloomLearn features a modular curriculum structure organized into **Subjects → Grades → Chapters → Parts → Lessons**.

### Science Curriculum (Comprehensive Grade 3 Deep-Dive):
Grade 3 Science is equipped with **13 complete master chapters**, each containing multi-part structured paragraph lessons with dedicated Q&A, ARASAAC scene specs, and video prompts:

1. **Plants & Living Things (`sc3-plants`)**: Life processes, flowering and non-flowering plants, seed germination, roots, and leaf functions.
2. **Animals (`sc3-animals`)**: Animal anatomy, skeletons, vertebrates vs. invertebrates, life cycles, senses, and prehistoric fossils.
3. **Animal Groups and Adaptations (`sc3-adaptations`)**: Metamorphosis, seasonal camouflage, hibernation, migration, blubber, group survival (herds, hives, schools), and genetic trait variation.
4. **Soil and Rocks (`sc3-soil`)**: Rock weathering, mineral properties, soil layers (topsoil, subsoil, bedrock), humus, earthworm aeration, Saudi farming (Al-Qassim, Asir terraces), and soil conservation.
5. **Air and Weather (`sc3-air`)**: Properties of air, atmospheric layers, respiration (lungs/gills), wind instruments (anemometer, wind vane), the water cycle, climate vs. weather, storm safety, clean wind energy, and pollution reduction.
6. **Heat & Thermal Energy (`sc3-heat`)**: Heat sources, conduction, convection, radiation, thermal conductors, insulators, and heat safety.
7. **Habitats and Environments (`sc3-habitats`)**: Worldwide ecosystems, desert adaptations (camels, oryx, ghaf trees), environmental protection, and ecosystem changes.
8. **Food Chains & Food Webs (`sc3-foodchains`)**: Producers, primary consumers, herbivores, carnivores, predators, prey, and decomposers.
9. **Water & States of Matter (`sc3-water`)**: Solid ice, liquid water, gaseous water vapor, boiling, freezing, and water conservation.
10. **Properties of Matter (`sc3-matter`)**: Mass, volume, density, buoyancy, and states of matter.
11. **Materials & Uses (`sc3-materials`)**: Natural vs. synthetic materials, flexibility, transparency, thermal and electrical insulation.
12. **The Human Body & Health (`sc3-body`)**: Internal organs (heart, brain, stomach, lungs), skeleton, paired muscles, dental hygiene, and nutrition.
13. **Light and Shadows (`sc3-light`)**: Light sources, transparent vs. opaque materials, shadow formation, mirrors, and reflection.

### Mathematics Curriculum:
- **Visual Counting Engine:** Automatically converts math equations (`5 apples - 3 apples`, `3 × 2 oranges`) into interactive visual counting stages.
- **Word Problem Parser:** Understands natural story problems (*"Sara has 5 apples. She gives 2 apples to Ali. How many are left?"*) and illustrates both the counting stage and a contextual storybook illustration.

### English & Phonics Curriculum:
- Spatial prepositions (`in`, `on`, `under`, `behind`, `next to`), colors, plurals, and action verbs with live visual feedback.

---

## 5. Technology Stack & Platform Capabilities

- **Mobile Framework:** React Native with Expo (TypeScript, function components, modular architecture).
- **Speech & Voice:** Live on-device speech recognition with fallback to Whisper API for accents and noisy environments.
- **Offline ARASAAC Scene Stage:** Zero-latency symbol rendering using internationally recognized ARASAAC augmentative and alternative communication (AAC) pictograms.
- **AI Visual Generation:** Integration with OpenAI DALL-E, Pollinations, and custom AI proxies.
- **Video Prompt Generation:** Structured metadata ready for direct API consumption by Sora, Runway, or Pika video microservices.
- **Bilingual TTS (Text-to-Speech):** High-clarity native pronunciation in English and Arabic via `expo-speech`.
- **Backend Architecture:** Node.js Express proxy securing API keys and serving dynamic scene assets.

---

## 6. Marketing Highlights for the Showcase App

### Short Description (App Card):
> **BloomLearn** is an AI-powered educational platform that turns children’s speech and lessons into interactive visual scenes, math counting stages, and video-ready animated stories. Supporting English and Arabic curricula, BloomLearn makes science, literacy, and math come alive.

### Key Value Points (Bullet Highlights):
- 🎙️ **Voice-to-Visual Learning:** Speak or type any sentence to watch it render into an interactive visual scene.
- 🎬 **Video-Ready Lessons:** Every science topic includes cinematic, child-safe AI video prompts designed for video generators.
- 📚 **Full School Curriculum:** 13+ in-depth Grade 3 Science chapters, early Math sums & story problems, and English language skills.
- 🧠 **Active Recall Q&A:** Embedded questions and answers after every lesson to test and solidify comprehension.
- 🌍 **Bilingual English & Arabic:** Native translations, regional cultural contexts, and full RTL layout support.
- 📴 **Offline Accessibility:** Works offline with on-device pictogram stages; connects to AI engines when online.
- 🔒 **Parent & Teacher Protection:** Secure 4-digit PIN lock keeping settings and keys safe.
