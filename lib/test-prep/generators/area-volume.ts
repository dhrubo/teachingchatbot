import { fmt, generateUntil, pick, randInt, roundTo, shuffle } from "../random";
import type { SkillGenerator } from "../types";

/** 1 d.p. answer plus the values a student gets with π ≈ 3.14 or by giving 2 d.p. */
function piAnswer(
  exactWithPi: number,
  coefficientOfPi: number
): { canonicalAnswer: string; acceptedVariants: string[] } {
  const canonicalAnswer = roundTo(exactWithPi, 1).toFixed(1);
  const variants = new Set([
    roundTo(exactWithPi, 2).toFixed(2),
    roundTo(coefficientOfPi * 3.14, 1).toFixed(1),
    roundTo(coefficientOfPi * 3.14, 2).toFixed(2),
  ]);
  variants.delete(canonicalAnswer);
  return { canonicalAnswer, acceptedVariants: [...variants] };
}

function kPiVariants(k: number): string[] {
  return [`${fmt(k)}π`, `${fmt(k)}pi`];
}

type Solid = {
  name: string;
  faces: number;
  edges: number;
  vertices: number;
  net: string;
  aliases?: string[];
};

const SOLIDS: readonly Solid[] = [
  {
    name: "Cube",
    faces: 6,
    edges: 12,
    vertices: 8,
    net: "6 identical squares",
  },
  {
    name: "Cuboid",
    faces: 6,
    edges: 12,
    vertices: 8,
    net: "6 rectangles (3 matching pairs)",
  },
  {
    name: "Triangular prism",
    faces: 5,
    edges: 9,
    vertices: 6,
    net: "2 triangles and 3 rectangles",
  },
  {
    name: "Square-based pyramid",
    faces: 5,
    edges: 8,
    vertices: 5,
    net: "1 square and 4 triangles",
    aliases: ["square based pyramid", "square pyramid"],
  },
  {
    name: "Tetrahedron",
    faces: 4,
    edges: 6,
    vertices: 4,
    net: "4 triangles",
    aliases: ["triangular-based pyramid", "triangular based pyramid"],
  },
  {
    name: "Pentagonal prism",
    faces: 7,
    edges: 15,
    vertices: 10,
    net: "2 pentagons and 5 rectangles",
  },
  {
    name: "Hexagonal prism",
    faces: 8,
    edges: 18,
    vertices: 12,
    net: "2 hexagons and 6 rectangles",
  },
];

const CURVED_NETS = [
  { name: "Cylinder", net: "2 circles and 1 rectangle" },
  { name: "Cone", net: "1 circle and 1 sector (a 'pizza slice' shape)" },
];

export const genNets: SkillGenerator = (level) => {
  if (level === 1) {
    const all = [
      ...SOLIDS.map((s) => ({ name: s.name, net: s.net, aliases: s.aliases })),
      ...CURVED_NETS.map((c) => ({ ...c, aliases: undefined })),
    ];
    const answer = pick(all);
    const distractors = shuffle(
      all.filter((s) => s.name !== answer.name).map((s) => s.name)
    ).slice(0, 3);
    return {
      calculatorAllowed: false,
      promptText: `A net is made from ${answer.net}. What 3D solid does it fold up to make?`,
      hintSpoken:
        "Each flat shape in the net becomes one face. Two matching end shapes joined by rectangles make a prism; one base with triangles meeting at a point makes a pyramid.",
      canonicalAnswer: answer.name,
      acceptedVariants: answer.aliases,
      choices: shuffle([answer.name, ...distractors]),
      workedSolution: `${answer.net} fold up to make a ${answer.name.toLowerCase()}.`,
      answerFormat: "text",
    };
  }

  if (level === 2) {
    const solid = pick(SOLIDS);
    const prop = pick(["faces", "edges", "vertices"] as const);
    return {
      calculatorAllowed: false,
      promptText: `How many ${prop} does a ${solid.name.toLowerCase()} have?`,
      hintSpoken:
        prop === "faces"
          ? `Count the shapes in its net: ${solid.net}.`
          : prop === "edges"
            ? "Edges are the lines where two faces meet. Count the edges around the ends first, then the ones joining them."
            : "Vertices are the corners. Count the corners on each end, or the base plus the top point.",
      canonicalAnswer: String(solid[prop]),
      workedSolution: `A ${solid.name.toLowerCase()} has ${solid.faces} faces, ${solid.edges} edges and ${solid.vertices} vertices.`,
    };
  }

  if (pick([true, false])) {
    const [l, w, h] = generateUntil(
      () => [randInt(2, 12), randInt(2, 10), randInt(2, 9)],
      (dims) => new Set(dims).size === 3
    ) as [number, number, number];
    const area = 2 * (l * w + l * h + w * h);
    return {
      calculatorAllowed: false,
      promptText: `The net of a cuboid measuring ${l} cm by ${w} cm by ${h} cm is cut out of card. What is the total area of the net?`,
      hintSpoken: `The net is 6 rectangles in 3 matching pairs: ${l} by ${w}, ${l} by ${h} and ${w} by ${h}. Add them all up.`,
      canonicalAnswer: String(area),
      unit: "cm²",
      workedSolution: `2 × (${l}×${w} + ${l}×${h} + ${w}×${h}) = 2 × (${l * w} + ${l * h} + ${w * h}) = ${area} cm².`,
    };
  }

  const side = randInt(2, 12);
  const area = 6 * side * side;
  return {
    calculatorAllowed: false,
    promptText: `The net of a cube has a total area of ${area} cm². What is the length of one edge of the cube?`,
    hintSpoken: `A cube's net is 6 identical squares. Find the area of one square, then square root it.`,
    canonicalAnswer: String(side),
    unit: "cm",
    workedSolution: `One square = ${area} ÷ 6 = ${side * side} cm². Edge = √${side * side} = ${side} cm.`,
  };
};

export const genArea2D: SkillGenerator = (level) => {
  if (level === 1) {
    const shape = pick(["rectangle", "triangle", "parallelogram"] as const);
    const [b, h] = generateUntil(
      () => [randInt(3, 15), randInt(2, 12)],
      ([x, y]) => shape !== "triangle" || (x * y) % 2 === 0
    ) as [number, number];
    const area = shape === "triangle" ? (b * h) / 2 : b * h;
    const names = {
      rectangle: `A rectangle is ${b} cm long and ${h} cm wide.`,
      triangle: `A triangle has a base of ${b} cm and a perpendicular height of ${h} cm.`,
      parallelogram: `A parallelogram has a base of ${b} cm and a perpendicular height of ${h} cm.`,
    } as const;
    return {
      calculatorAllowed: false,
      promptText: `${names[shape]} Work out its area.`,
      hintSpoken:
        shape === "triangle"
          ? "Area of a triangle = half × base × perpendicular height."
          : "Multiply the base by the perpendicular height.",
      canonicalAnswer: String(area),
      unit: "cm²",
      workedSolution:
        shape === "triangle"
          ? `½ × ${b} × ${h} = ${area} cm².`
          : `${b} × ${h} = ${area} cm².`,
    };
  }

  if (level === 2) {
    if (pick([true, false])) {
      const [a, b, h] = generateUntil(
        () => [randInt(3, 12), randInt(5, 16), randInt(2, 10)],
        ([x, y, z]) => x !== y && ((x + y) * z) % 2 === 0
      ) as [number, number, number];
      const area = ((a + b) * h) / 2;
      return {
        calculatorAllowed: false,
        promptText: `A trapezium has parallel sides of ${a} cm and ${b} cm. The perpendicular distance between them is ${h} cm. Work out its area.`,
        hintSpoken:
          "Area of a trapezium = half × (a + b) × h. Add the parallel sides first.",
        canonicalAnswer: String(area),
        unit: "cm²",
        workedSolution: `½ × (${a} + ${b}) × ${h} = ½ × ${a + b} × ${h} = ${area} cm².`,
      };
    }
    const W = randInt(8, 16);
    const H = randInt(6, 14);
    const cw = randInt(2, W - 3);
    const ch = randInt(2, H - 3);
    const area = W * H - cw * ch;
    return {
      calculatorAllowed: false,
      promptText: `An L-shape is made by cutting a ${cw} cm by ${ch} cm rectangle from one corner of a ${W} cm by ${H} cm rectangle. Work out the area of the L-shape.`,
      hintSpoken:
        "Find the area of the big rectangle, then subtract the area of the piece that was cut out.",
      canonicalAnswer: String(area),
      unit: "cm²",
      workedSolution: `${W} × ${H} − ${cw} × ${ch} = ${W * H} − ${cw * ch} = ${area} cm².`,
    };
  }

  if (pick([true, false])) {
    const b = pick([4, 6, 8, 10, 12, 14, 16]);
    const h = randInt(3, 15);
    const area = (b * h) / 2;
    return {
      calculatorAllowed: false,
      promptText: `A triangle has an area of ${area} cm² and a base of ${b} cm. Work out its perpendicular height.`,
      hintSpoken: `Use area = ½ × base × height backwards: ${area} = ½ × ${b} × h. Solve for h.`,
      canonicalAnswer: String(h),
      unit: "cm",
      workedSolution: `${area} = ½ × ${b} × h = ${b / 2}h, so h = ${area} ÷ ${b / 2} = ${h} cm.`,
    };
  }

  const [a, b, h] = generateUntil(
    () => [randInt(3, 10), randInt(6, 15), randInt(3, 12)],
    ([x, y, z]) => x !== y && ((x + y) * z) % 2 === 0
  ) as [number, number, number];
  const area = ((a + b) * h) / 2;
  return {
    calculatorAllowed: false,
    promptText: `A trapezium has an area of ${area} cm². Its parallel sides are ${a} cm and ${b} cm. Work out its perpendicular height.`,
    hintSpoken: `${area} = ½ × (${a} + ${b}) × h. Simplify the right-hand side, then divide.`,
    canonicalAnswer: String(h),
    unit: "cm",
    workedSolution: `${area} = ½ × ${a + b} × h = ${fmt((a + b) / 2)}h, so h = ${area} ÷ ${fmt((a + b) / 2)} = ${h} cm.`,
  };
};

export const genCircle: SkillGenerator = (level) => {
  if (level === 1) {
    const d = randInt(4, 30);
    const ans = piAnswer(Math.PI * d, d);
    return {
      calculatorAllowed: true,
      promptText: `Work out the circumference of a circle with diameter ${d} cm. Give your answer to 1 decimal place.`,
      hintSpoken: `Circumference = π × diameter. Use the π button on your calculator: π × ${d}.`,
      ...ans,
      unit: "cm",
      workedSolution: `C = π × ${d} = ${roundTo(Math.PI * d, 4)}… = ${ans.canonicalAnswer} cm (1 d.p.).`,
    };
  }

  if (level === 2) {
    const r = randInt(2, 15);
    const ans = piAnswer(Math.PI * r * r, r * r);
    return {
      calculatorAllowed: true,
      promptText: `Work out the area of a circle with radius ${r} cm. Give your answer to 1 decimal place.`,
      hintSpoken: `Area = π × r². Square the radius FIRST: ${r}² = ${r * r}, then multiply by π.`,
      ...ans,
      unit: "cm²",
      workedSolution: `A = π × ${r}² = π × ${r * r} = ${ans.canonicalAnswer} cm² (1 d.p.).`,
    };
  }

  const variant = pick(["diameter-area", "semicircle", "exact"] as const);
  if (variant === "diameter-area") {
    const d = pick([6, 8, 10, 12, 14, 16, 18, 20, 24]);
    const r = d / 2;
    const ans = piAnswer(Math.PI * r * r, r * r);
    return {
      calculatorAllowed: true,
      promptText: `Work out the area of a circle with DIAMETER ${d} cm. Give your answer to 1 decimal place.`,
      hintSpoken: `Halve the diameter to get the radius (${r} cm) before you use area = π r².`,
      ...ans,
      unit: "cm²",
      workedSolution: `r = ${d} ÷ 2 = ${r}. A = π × ${r}² = ${ans.canonicalAnswer} cm².`,
    };
  }
  if (variant === "semicircle") {
    const r = randInt(3, 12);
    const ans = piAnswer((Math.PI * r * r) / 2, (r * r) / 2);
    return {
      calculatorAllowed: true,
      promptText: `Work out the area of a semicircle with radius ${r} cm. Give your answer to 1 decimal place.`,
      hintSpoken:
        "A semicircle is half a circle: work out π r², then halve it.",
      ...ans,
      unit: "cm²",
      workedSolution: `½ × π × ${r}² = ½ × ${roundTo(Math.PI * r * r, 3)}… = ${ans.canonicalAnswer} cm².`,
    };
  }
  const d = pick([4, 6, 8, 10, 12, 14, 18, 20]);
  const k = (d / 2) ** 2;
  return {
    calculatorAllowed: false,
    promptText: `A circle has diameter ${d} cm. Its exact area is kπ cm². Work out the value of k.`,
    hintSpoken: "Exact means leave π as π. Find the radius, then square it.",
    canonicalAnswer: String(k),
    acceptedVariants: kPiVariants(k),
    workedSolution: `r = ${d / 2}, so area = π × ${d / 2}² = ${k}π cm². k = ${k}.`,
  };
};

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
];

export const genSurfaceAreaPrism: SkillGenerator = (level) => {
  if (level === 1) {
    const [l, w, h] = generateUntil(
      () => [randInt(2, 12), randInt(2, 10), randInt(2, 9)],
      (dims) => new Set(dims).size >= 2
    ) as [number, number, number];
    const sa = 2 * (l * w + l * h + w * h);
    return {
      calculatorAllowed: false,
      promptText: `Work out the total surface area of a cuboid measuring ${l} cm by ${w} cm by ${h} cm.`,
      hintSpoken:
        "A cuboid has 6 faces in 3 matching pairs. Find the area of each different face, add them, then double.",
      canonicalAnswer: String(sa),
      unit: "cm²",
      workedSolution: `2 × (${l}×${w} + ${l}×${h} + ${w}×${h}) = 2 × ${l * w + l * h + w * h} = ${sa} cm².`,
    };
  }

  if (level === 2) {
    const [a, b, c] = pick(TRIPLES);
    const len = randInt(5, 20);
    const ends = a * b; // two triangles of area ab/2
    const sides = (a + b + c) * len;
    const sa = ends + sides;
    return {
      calculatorAllowed: true,
      promptText: `A triangular prism has a right-angled triangle as its cross-section, with sides ${a} cm, ${b} cm and ${c} cm. The prism is ${len} cm long. Work out its total surface area.`,
      hintSpoken: `There are 2 triangle ends, each ½ × ${a} × ${b}, and 3 rectangles: each is one side of the triangle times the length ${len} cm.`,
      canonicalAnswer: String(sa),
      unit: "cm²",
      workedSolution: `Triangles: 2 × ½ × ${a} × ${b} = ${ends}. Rectangles: (${a} + ${b} + ${c}) × ${len} = ${sides}. Total = ${sa} cm².`,
    };
  }

  if (pick([true, false])) {
    const s = randInt(2, 12);
    return {
      calculatorAllowed: false,
      promptText: `A cube has a total surface area of ${6 * s * s} cm². Work out the length of one edge.`,
      hintSpoken:
        "A cube has 6 identical square faces. Divide by 6, then square root.",
      canonicalAnswer: String(s),
      unit: "cm",
      workedSolution: `${6 * s * s} ÷ 6 = ${s * s}. √${s * s} = ${s} cm.`,
    };
  }

  const l = randInt(4, 12);
  const w = randInt(2, 9);
  const h = randInt(2, 10);
  const sa = 2 * (l * w + l * h + w * h);
  return {
    calculatorAllowed: true,
    promptText: `A cuboid has length ${l} cm, width ${w} cm and height h cm. Its total surface area is ${sa} cm². Work out h.`,
    hintSpoken: `Write the surface area with h in it: 2×${l}×${w} + 2×${l}×h + 2×${w}×h = ${sa}. Collect the h terms and solve.`,
    canonicalAnswer: String(h),
    unit: "cm",
    workedSolution: `${2 * l * w} + ${2 * (l + w)}h = ${sa}, so ${2 * (l + w)}h = ${sa - 2 * l * w} and h = ${h} cm.`,
  };
};

export const genSurfaceAreaCylinder: SkillGenerator = (level) => {
  const r = randInt(2, 10);
  const h = randInt(3, 20);

  if (level === 1) {
    const ans = piAnswer(2 * Math.PI * r * h, 2 * r * h);
    return {
      calculatorAllowed: true,
      promptText: `A cylinder has radius ${r} cm and height ${h} cm. Work out its CURVED surface area. Give your answer to 1 decimal place.`,
      hintSpoken:
        "Unroll the curved surface: it's a rectangle. Its width is the circumference, 2πr, and its height is h.",
      ...ans,
      unit: "cm²",
      workedSolution: `Curved SA = 2πrh = 2 × π × ${r} × ${h} = ${ans.canonicalAnswer} cm².`,
    };
  }

  if (level === 2) {
    const ans = piAnswer(
      2 * Math.PI * r * r + 2 * Math.PI * r * h,
      2 * r * r + 2 * r * h
    );
    return {
      calculatorAllowed: true,
      promptText: `A closed cylinder has radius ${r} cm and height ${h} cm. Work out its TOTAL surface area. Give your answer to 1 decimal place.`,
      hintSpoken:
        "Total = 2 circles (top and bottom, each πr²) + the curved surface (2πrh).",
      ...ans,
      unit: "cm²",
      workedSolution: `2πr² + 2πrh = ${roundTo(2 * Math.PI * r * r, 2)} + ${roundTo(2 * Math.PI * r * h, 2)} = ${ans.canonicalAnswer} cm².`,
    };
  }

  if (pick([true, false])) {
    const k = 2 * r * r + 2 * r * h;
    return {
      calculatorAllowed: false,
      promptText: `A closed cylinder has radius ${r} cm and height ${h} cm. Its exact total surface area is kπ cm². Work out k.`,
      hintSpoken: `Leave π out: 2 × ${r}² + 2 × ${r} × ${h}.`,
      canonicalAnswer: String(k),
      acceptedVariants: kPiVariants(k),
      workedSolution: `2πr² + 2πrh = ${2 * r * r}π + ${2 * r * h}π = ${k}π. k = ${k}.`,
    };
  }

  const ans = piAnswer(
    Math.PI * r * r + 2 * Math.PI * r * h,
    r * r + 2 * r * h
  );
  return {
    calculatorAllowed: true,
    promptText: `A tin is a cylinder with radius ${r} cm and height ${h} cm. It has a base but NO lid. Work out the area of metal needed to make it. Give your answer to 1 decimal place.`,
    hintSpoken:
      "Only ONE circle this time (the base), plus the curved surface 2πrh.",
    ...ans,
    unit: "cm²",
    workedSolution: `πr² + 2πrh = ${roundTo(Math.PI * r * r, 2)} + ${roundTo(2 * Math.PI * r * h, 2)} = ${ans.canonicalAnswer} cm².`,
  };
};

export const genVolumePrism: SkillGenerator = (level) => {
  if (level === 1) {
    if (pick([true, false])) {
      const [l, w, h] = [randInt(2, 12), randInt(2, 10), randInt(2, 9)];
      return {
        calculatorAllowed: false,
        promptText: `Work out the volume of a cuboid measuring ${l} cm by ${w} cm by ${h} cm.`,
        hintSpoken: "Volume of a cuboid = length × width × height.",
        canonicalAnswer: String(l * w * h),
        unit: "cm³",
        workedSolution: `${l} × ${w} × ${h} = ${l * w * h} cm³.`,
      };
    }
    const a = randInt(6, 40);
    const len = randInt(3, 15);
    return {
      calculatorAllowed: false,
      promptText: `A prism has a cross-sectional area of ${a} cm² and a length of ${len} cm. Work out its volume.`,
      hintSpoken: "Volume of any prism = area of the cross-section × length.",
      canonicalAnswer: String(a * len),
      unit: "cm³",
      workedSolution: `${a} × ${len} = ${a * len} cm³.`,
    };
  }

  if (level === 2) {
    const [b, h] = generateUntil(
      () => [randInt(3, 12), randInt(2, 10)],
      ([x, y]) => (x * y) % 2 === 0
    ) as [number, number];
    const len = randInt(4, 20);
    const v = ((b * h) / 2) * len;
    return {
      calculatorAllowed: true,
      promptText: `A triangular prism has a triangular cross-section with base ${b} cm and perpendicular height ${h} cm. The prism is ${len} cm long. Work out its volume.`,
      hintSpoken: `Find the area of the triangle end first (½ × ${b} × ${h}), then multiply by the length.`,
      canonicalAnswer: String(v),
      unit: "cm³",
      workedSolution: `Cross-section = ½ × ${b} × ${h} = ${(b * h) / 2} cm². Volume = ${(b * h) / 2} × ${len} = ${v} cm³.`,
    };
  }

  const variant = pick(["trapezium", "litres", "reverse"] as const);
  if (variant === "trapezium") {
    const [a, b, h] = generateUntil(
      () => [randInt(3, 10), randInt(5, 14), randInt(2, 8)],
      ([x, y, z]) => x !== y && ((x + y) * z) % 2 === 0
    ) as [number, number, number];
    const len = randInt(5, 20);
    const area = ((a + b) * h) / 2;
    return {
      calculatorAllowed: true,
      promptText: `A prism has a trapezium cross-section. The parallel sides are ${a} cm and ${b} cm, and the perpendicular height of the trapezium is ${h} cm. The prism is ${len} cm long. Work out its volume.`,
      hintSpoken:
        "Area of the trapezium = half × (a + b) × h. Then multiply by the length of the prism.",
      canonicalAnswer: String(area * len),
      unit: "cm³",
      workedSolution: `Cross-section = ½ × (${a} + ${b}) × ${h} = ${area} cm². Volume = ${area} × ${len} = ${area * len} cm³.`,
    };
  }
  if (variant === "litres") {
    const [l, w, h] = generateUntil(
      () => [
        pick([20, 25, 30, 40, 50, 60, 80]),
        pick([20, 25, 30, 40]),
        pick([20, 25, 30, 40, 50]),
      ],
      ([x, y, z]) => (x * y * z) % 1000 === 0
    ) as [number, number, number];
    const litres = (l * w * h) / 1000;
    return {
      calculatorAllowed: true,
      promptText: `A fish tank is a cuboid ${l} cm long, ${w} cm wide and ${h} cm tall. How many litres of water does it hold when full? (1 litre = 1000 cm³)`,
      hintSpoken:
        "Find the volume in cubic centimetres, then divide by 1000 to change to litres.",
      canonicalAnswer: String(litres),
      unit: "litres",
      workedSolution: `${l} × ${w} × ${h} = ${l * w * h} cm³ = ${l * w * h} ÷ 1000 = ${litres} litres.`,
    };
  }
  const l = randInt(3, 12);
  const w = randInt(2, 10);
  const h = randInt(2, 15);
  return {
    calculatorAllowed: true,
    promptText: `A cuboid has a volume of ${l * w * h} cm³. Its base is ${l} cm by ${w} cm. Work out its height.`,
    hintSpoken: `Volume = base area × height. The base area is ${l} × ${w}.`,
    canonicalAnswer: String(h),
    unit: "cm",
    workedSolution: `Base area = ${l * w} cm². Height = ${l * w * h} ÷ ${l * w} = ${h} cm.`,
  };
};

export const genVolumeCylinder: SkillGenerator = (level) => {
  if (level === 1) {
    const r = randInt(2, 10);
    const h = randInt(3, 20);
    const ans = piAnswer(Math.PI * r * r * h, r * r * h);
    return {
      calculatorAllowed: true,
      promptText: `A cylinder has radius ${r} cm and height ${h} cm. Work out its volume. Give your answer to 1 decimal place.`,
      hintSpoken:
        "A cylinder is a prism with a circle cross-section: volume = π r² × h.",
      ...ans,
      unit: "cm³",
      workedSolution: `V = π × ${r}² × ${h} = π × ${r * r * h} = ${ans.canonicalAnswer} cm³.`,
    };
  }

  if (level === 2) {
    const d = pick([4, 6, 8, 10, 12, 14, 16, 20]);
    const h = randInt(5, 25);
    const r = d / 2;
    const ans = piAnswer(Math.PI * r * r * h, r * r * h);
    return {
      calculatorAllowed: true,
      promptText: `A can of soup is a cylinder with DIAMETER ${d} cm and height ${h} cm. Work out its volume. Give your answer to 1 decimal place.`,
      hintSpoken: `Halve the diameter first: the radius is ${r} cm. Then use π r² h.`,
      ...ans,
      unit: "cm³",
      workedSolution: `r = ${r}. V = π × ${r}² × ${h} = ${ans.canonicalAnswer} cm³.`,
    };
  }

  const r = randInt(2, 8);
  const h = randInt(3, 20);
  const k = r * r * h;
  if (pick([true, false])) {
    return {
      calculatorAllowed: false,
      promptText: `A cylinder has radius ${r} cm and height ${h} cm. Its exact volume is kπ cm³. Work out k.`,
      hintSpoken: `Leave π as π: k = ${r}² × ${h}.`,
      canonicalAnswer: String(k),
      acceptedVariants: kPiVariants(k),
      workedSolution: `V = π × ${r}² × ${h} = ${k}π, so k = ${k}.`,
    };
  }
  return {
    calculatorAllowed: false,
    promptText: `A cylinder has a volume of ${k}π cm³ and a radius of ${r} cm. Work out its height.`,
    hintSpoken: `${k}π = π × ${r}² × h. Cancel the π's and divide by ${r * r}.`,
    canonicalAnswer: String(h),
    unit: "cm",
    workedSolution: `${k}π = π × ${r * r} × h, so h = ${k} ÷ ${r * r} = ${h} cm.`,
  };
};
