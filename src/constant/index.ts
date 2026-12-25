// Fill these in and they appear in the contact section and footer.
export const studio = {
  email: "",
  instagram: "", // full link, e.g. https://www.instagram.com/...
  whatsapp: "", // full link, e.g. https://wa.me/62...
};

export type Project = {
  id: string;
  name: string;
  category: "Residential" | "Commercial";
  discipline: "Architectural design" | "Interior design";
  description: string;
  image: string;
  drawing: string;
  alt: string;
  /** Close-ups cut from the main photo. x/y: centre in %, zoom: 1 = whole photo. */
  details: { x: number; y: number; zoom: number; alt: string }[];
};

// Names describe what each photo shows. Replace them with the real project names.
// The first one opens the homepage.
export const projects: Project[] = [
  {
    id: "maple-court",
    name: "Maple Court",
    category: "Residential",
    discipline: "Architectural design",
    description:
      "The most important material we design with is light. A glass gallery turns around one tree, so every room reads the hour from its shadow.",
    image: "/images/Projects/Project1.jpg",
    drawing: "/images/Projects/Project1-drawing.webp",
    alt: "Gravel courtyard with a red maple beside a tall glass gallery",
    details: [
      { x: 18, y: 30, zoom: 2.1, alt: "Red maple leaves lit by low sun against a dark wall" },
      { x: 78, y: 78, zoom: 1.7, alt: "Stone block on gravel beside the glass gallery" },
    ],
  },
  {
    id: "arch-window-room",
    name: "Arch Window Room",
    category: "Commercial",
    discipline: "Interior design",
    description:
      "One window does the lighting. Walls, floor and ceiling go dark so the arch and the green beside it carry the room.",
    image: "/images/Projects/Project2.jpg",
    drawing: "/images/Projects/Project2-drawing.webp",
    alt: "Dark room with an arched window, a teal cabinet and a potted fig tree",
    details: [
      { x: 88, y: 42, zoom: 2.0, alt: "Arched window with a fig tree in front of it" },
      { x: 55, y: 55, zoom: 1.7, alt: "Teal cabinet below a backlit mirror" },
    ],
  },
  {
    id: "oak-kitchen",
    name: "Oak Kitchen",
    category: "Residential",
    discipline: "Interior design",
    description:
      "A small kitchen kept calm: full-height oak fronts, one dark worktop, and a round table where the daylight lands.",
    image: "/images/Projects/Project3.jpg",
    drawing: "/images/Projects/Project3-drawing.webp",
    alt: "Oak kitchen with a black worktop and a round table by the window",
    details: [
      { x: 12, y: 72, zoom: 2.0, alt: "Round table and black chairs by the window" },
      { x: 70, y: 50, zoom: 1.7, alt: "Oak fronts above a dark worktop" },
    ],
  },
  {
    id: "stone-terrace",
    name: "Stone Terrace",
    category: "Residential",
    discipline: "Architectural design",
    description:
      "An outdoor room for evenings. Stone, timber and a fire at the far end hold a long table together under the trees.",
    image: "/images/Projects/Project4.jpg",
    drawing: "/images/Projects/Project4-drawing.webp",
    alt: "Stone terrace at dusk with a long timber table and an outdoor fireplace",
    details: [
      { x: 80, y: 38, zoom: 2.0, alt: "Outdoor fireplace with stacked firewood" },
      { x: 38, y: 45, zoom: 1.7, alt: "Outdoor kitchen under a canopy with warm light" },
    ],
  },
];

export const services = [
  {
    name: "Architectural Design",
    description:
      "Plans, sections and volumes for houses, shops and workplaces, drawn until every room has a reason to be there.",
  },
  {
    name: "Planning Applications",
    description:
      "The drawings and documents an application needs: boundaries, heights, access, and the shade a building throws on its neighbours.",
  },
  {
    name: "Interior Design",
    description:
      "Layout, joinery, lighting and furniture, decided together with the building instead of after it.",
  },
  {
    name: "Conservation & Heritage",
    description:
      "Repairing what is worth keeping, and adding new parts that sit honestly beside the old.",
  },
  {
    name: "Create & Construct",
    description:
      "We stay through construction, checking on site that what gets built matches what was drawn.",
  },
];

export const menu = [
  { name: "Portfolio", href: "/#portfolio" },
  { name: "Services", href: "/#services" },
  { name: "About", href: "/#about" },
  { name: "Contact", href: "/#contact" },
];
