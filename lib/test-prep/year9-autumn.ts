import type { ResourceLink, TestPrepPack } from "./types";

/*
 * Year 9 Autumn Term maths test, built from the school's topic sheet
 * ("YEAR 9 – AUTUMN TERM – TOPIC LIST"). Topic names mirror the sheet so a
 * student can tick them off against what their teacher handed out. Video and
 * worksheet links are the ones embedded in that sheet.
 */

function video(url: string): ResourceLink {
  return { kind: "video", label: "Teacher's video", url };
}

function worksheet(url: string, label = "Worksheet"): ResourceLink {
  return { kind: "worksheet", label, url };
}

const slides = (id: string) =>
  `https://docs.google.com/presentation/d/${id}/edit?usp=sharing`;
const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const mathsWhiteboard = (topics: string[], levels: number[]) => {
  const params = new URLSearchParams();
  for (const [i, t] of topics.entries()) {
    params.set(`q${i + 1}`, t);
  }
  for (const [i, l] of levels.entries()) {
    params.set(`level${i + 1}`, String(l));
  }
  return `https://mathswhiteboard.com/MWB/revisionpack.php?${params.toString()}`;
};
const repeat = <T>(value: T, times: number): T[] =>
  Array.from({ length: times }, () => value);

export const YEAR_9_AUTUMN_PACK: TestPrepPack = {
  id: "y9-autumn",
  title: "Year 9 Autumn Maths Test",
  shortTitle: "Y9 Autumn Test",
  subtitle:
    "Everything on your Autumn Term topic list — practise each skill with fresh numbers, then sit a full mock.",
  sittings: [
    {
      date: "2026-12-03",
      label: "Thursday 3 December",
      classes: ["9YE", "9YN", "9YS", "9YT"],
    },
    {
      date: "2026-12-07",
      label: "Monday 7 December",
      classes: ["9XE", "9XS", "9XT"],
    },
  ],
  mockBlueprint: {
    "properties-of-numbers": 2,
    ratio: 2,
    percentage: 3,
    "area-volume": 3,
    "equations-inequalities": 2,
    "speed-distance-time": 2,
    "similar-shapes": 1,
  },
  groups: [
    {
      id: "properties-of-numbers",
      title: "Properties of Numbers",
      accentClass: "from-emerald-600 to-green-500",
      skills: [
        {
          id: "prime-factors",
          title: "Write a number as a product of prime factors",
          shortTitle: "Prime factors",
          summary:
            "Use a factor tree and write the answer in index form, e.g. 360 = 2³ × 3² × 5.",
          resources: [
            video(`${youtube("KY1LlKcIVvw")}&t=2s`),
            worksheet(slides("1Kd8rhLuhVEbcqdt1S-VVhZJ6FAldwgu04wiXmDvbvzs")),
          ],
          askPrompt: "How do I write 360 as a product of prime factors?",
        },
        {
          id: "hcf-lcm",
          title: "Use prime factorisation to find HCF & LCM",
          shortTitle: "HCF & LCM",
          summary:
            "Shared primes give the HCF; every prime at its highest power gives the LCM.",
          resources: [
            video(`${youtube("kHLwbPwvTtw")}&t=1s`),
            worksheet(slides("1S2HiPR5oT23TKmyee_p43vHd30nV1nWPIOhWurFW_EE")),
          ],
          askPrompt:
            "How do I use prime factors to find the HCF and LCM of 24 and 36?",
        },
        {
          id: "number-types",
          title: "Integers, real numbers & rational numbers",
          shortTitle: "Number types",
          summary:
            "Sort numbers into integers, rational and irrational — and turn recurring decimals into fractions.",
          resources: [video(`${youtube("wzAotwNPhm8")}&t=1s`)],
          askPrompt:
            "Is the square root of 12 rational or irrational, and why?",
        },
      ],
    },
    {
      id: "ratio",
      title: "Ratio",
      accentClass: "from-red-600 to-rose-500",
      resources: [
        worksheet(
          slides("19JSmor50bKX9zNseaCLnitJHzc3gHicRIk0wQsZGZtI"),
          "Ratio slides"
        ),
      ],
      skills: [
        {
          id: "ratio-simplify",
          title: "Simplify a ratio",
          shortTitle: "Simplify",
          summary:
            "Divide every part by the HCF; match units and clear decimals first.",
          resources: [
            video(youtube("pSKJMIJct_I")),
            worksheet(
              mathsWhiteboard(repeat("simplifyratios", 6), [1, 1, 1, 3, 3, 3])
            ),
          ],
          askPrompt: "How do I simplify the ratio 40p : £2?",
        },
        {
          id: "ratio-one-to-n",
          title: "Express a ratio as 1 : n",
          shortTitle: "Express as 1 : n",
          summary: "Divide both parts by the first part — n can be a decimal.",
          resources: [
            video(youtube("B3uqpN7LxRo")),
            worksheet(
              mathsWhiteboard(repeat("simplifyratios", 6), repeat(2, 6))
            ),
          ],
          askPrompt: "How do I write 4 : 10 in the form 1 : n?",
        },
        {
          id: "ratio-m-to-n",
          title: "Express a ratio as m : n",
          shortTitle: "Express as m : n",
          summary:
            "Write a situation, fraction or pair of ratios as a whole-number ratio in its simplest form.",
          resources: [
            video(youtube("ejhYX2cku7o")),
            worksheet(slides("1rg7y4fHnRIitQjeQUoOGJoVbF0FsyODGx3Ti6D_q1qo")),
          ],
          askPrompt:
            "3/8 of the counters are red and the rest are blue. How do I write red : blue?",
        },
        {
          id: "ratio-more-than",
          title: "Ratio worded problems (more than)",
          shortTitle: "Worded (more than)",
          summary:
            "Turn 'gets 12 more than' into a number of parts, find one part, then answer the question.",
          resources: [
            video(youtube("UaGpRNifYpA")),
            worksheet(slides("1T4RxBohAVULM8T6nG8_3iZM5bZedXQoSk4pnsXY1RIc")),
          ],
          relatedTopicSlug: "ratio-sharing",
          askPrompt:
            "Ali and Ben share sweets in the ratio 3 : 5. Ben gets 12 more than Ali. How many sweets are there?",
        },
      ],
    },
    {
      id: "percentage",
      title: "Percentage",
      accentClass: "from-purple-700 to-fuchsia-600",
      skills: [
        {
          id: "percent-increase-decrease",
          title: "Percentage increase & decrease",
          shortTitle: "Increase & decrease",
          summary:
            "Find the percentage and add or subtract it — or use a single decimal multiplier.",
          resources: [
            video(youtube("UULJ9_7peZU")),
            worksheet(slides("1G663nUq9c--MdSPw4RsMt8zy9KMMAUHvq0oQHD9-CDQ")),
          ],
          askPrompt: "How do I decrease £240 by 35% using a multiplier?",
        },
        {
          id: "percent-change",
          title: "Express a change as a percentage",
          shortTitle: "Percentage change",
          summary:
            "Change ÷ ORIGINAL × 100 — for increases, decreases and profit.",
          resources: [
            video(youtube("Kh-euMm_6Is")),
            worksheet(slides("1aAwi5gXd_QiOJgKj66wQIQV5d_eNsdJAp0gopMfagmQ")),
          ],
          askPrompt:
            "A price rises from £40 to £46. How do I work out the percentage increase?",
        },
        {
          id: "reverse-percent",
          title: "Reverse percentage",
          shortTitle: "Reverse %",
          summary:
            "Work back to the original amount by dividing by the multiplier.",
          resources: [
            video(youtube("MzDpBzXqZU8")),
            worksheet(slides("15hu8P5m51Rdt8g_1ifxd06371c9OcFOzIGtR2_HA6y4")),
          ],
          relatedTopicSlug: "reverse-percentages",
          askPrompt:
            "In a 20% sale a coat costs £64. How do I find the original price?",
        },
        {
          id: "percent-problems",
          title: "Solve problems with percentages",
          shortTitle: "% problems",
          summary:
            "Scores as percentages, 'how many do NOT…', comparisons and successive changes.",
          resources: [
            video(youtube("YXpZhN6iwXI")),
            worksheet(
              "https://corbettmaths.com/2021/03/09/percentages-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt:
            "A price goes up 20% then down 20%. Why isn't it back to the original price?",
        },
        {
          id: "repeated-percent",
          title: "Repeated percentage change",
          shortTitle: "Repeated % change",
          summary: "Growth and decay year after year: start × multiplierⁿ.",
          resources: [
            worksheet(slides("1jF7drN7u47oW-8OceKcr_8d8iCfif4p8tDTc6t93uQs")),
          ],
          askPrompt:
            "A van worth £12000 loses 15% of its value each year. What is it worth after 3 years?",
        },
        {
          id: "simple-interest",
          title: "Simple interest",
          shortTitle: "Simple interest",
          summary:
            "The same interest every year: rate × amount × years. Work backwards for the rate or time.",
          resources: [
            worksheet(
              mathsWhiteboard(repeat("simpleinterest", 6), [1, 2, 3, 4, 5, 6])
            ),
          ],
          askPrompt:
            "How much simple interest does £500 earn at 3% per year for 4 years?",
        },
        {
          id: "compound-interest",
          title: "Compound interest",
          shortTitle: "Compound interest",
          summary:
            "Interest on the interest: amount × (1 + r/100)ⁿ, to the nearest penny.",
          resources: [
            video(youtube("JxzhTD50dQg")),
            worksheet(slides("1HNBRqcgrucKiO0Dcn6S3DEA0elWiSgEE2cw1w1c-qJw")),
          ],
          relatedTopicSlug: "compound-interest",
          askPrompt:
            "How do I find the value of £2000 after 3 years at 4% compound interest?",
        },
      ],
    },
    {
      id: "area-volume",
      title: "Area and Volume",
      accentClass: "from-orange-700 to-amber-600",
      skills: [
        {
          id: "nets",
          title: "Nets of solids",
          shortTitle: "Nets",
          summary: "Match nets to solids and count faces, edges and vertices.",
          resources: [
            worksheet(
              "https://corbettmaths.com/2019/08/22/nets-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt: "What does the net of a triangular prism look like?",
        },
        {
          id: "area-2d",
          title: "Area of 2D shapes",
          shortTitle: "Area of 2D shapes",
          summary:
            "Rectangles, triangles, parallelograms, trapeziums and compound shapes — forwards and backwards.",
          resources: [
            video(youtube("aFeqbds1y9Y")),
            worksheet(
              mathsWhiteboard(
                [
                  ...repeat("areaof2dshapes", 3),
                  ...repeat("areaof2dshapesreverse", 3),
                ],
                [2, 3, 4, 2, 4, 6]
              )
            ),
          ],
          askPrompt: "How do I find the area of a trapezium?",
        },
        {
          id: "circle",
          title: "Area and circumference of a circle",
          shortTitle: "Circles",
          summary: "C = πd and A = πr², to 1 d.p. or in terms of π.",
          resources: [
            video(youtube("d3qMfo5EBcU")),
            worksheet(
              mathsWhiteboard(repeat("areaofcircle", 6), [1, 2, 3, 4, 5, 6])
            ),
          ],
          relatedTopicSlug: "circles-and-sectors",
          askPrompt:
            "What is the difference between the area and the circumference of a circle?",
        },
        {
          id: "surface-area-prism",
          title: "Surface area of prisms",
          shortTitle: "SA of prisms",
          summary:
            "Add up the area of every face — cuboids, triangular prisms and working backwards.",
          resources: [
            video(youtube("0FPCoUiJDGE")),
            worksheet(
              "https://corbettmaths.com/2025/09/03/surface-area-prisms-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt: "How do I find the surface area of a triangular prism?",
        },
        {
          id: "surface-area-cylinder",
          title: "Surface area of cylinders",
          shortTitle: "SA of cylinders",
          summary: "Two circles plus the curved rectangle: 2πr² + 2πrh.",
          resources: [
            worksheet(
              "https://corbettmaths.com/2019/09/06/surface-area-of-cylinders-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt: "How do I find the total surface area of a cylinder?",
        },
        {
          id: "volume-prism",
          title: "Volume of prisms",
          shortTitle: "Volume of prisms",
          summary:
            "Cross-sectional area × length, plus litres and working backwards.",
          resources: [
            video(youtube("0FPCoUiJDGE")),
            worksheet(
              "https://corbettmaths.com/2019/09/09/volume-of-a-prism-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt: "How do I find the volume of a triangular prism?",
        },
        {
          id: "volume-cylinder",
          title: "Volume of cylinders",
          shortTitle: "Volume of cylinders",
          summary:
            "V = πr²h — watch out for diameters and answers in terms of π.",
          resources: [
            video(youtube("WJ9EIMcfOhM")),
            worksheet(
              "https://corbettmaths.com/2019/09/09/volume-of-a-cylinder-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt:
            "How do I find the volume of a cylinder with diameter 10 cm and height 12 cm?",
        },
      ],
    },
    {
      id: "equations-inequalities",
      title: "Equations / Inequalities",
      accentClass: "from-red-700 to-red-500",
      skills: [
        {
          id: "equations",
          title: "Equations",
          shortTitle: "Equations",
          summary: "Two-step, unknowns on both sides, brackets and fractions.",
          resources: [
            video(
              `${youtube("mYsHbiOEYAc")}&list=PLJ6MxZJs9Ht-j0UYSrlbwW8jN4kY7ODKL&index=25`
            ),
          ],
          relatedTopicSlug: "solving-linear-equations",
          askPrompt: "How do I solve 3(2x − 1) = 2(x + 5)?",
        },
        {
          id: "inequalities",
          title: "Inequalities",
          shortTitle: "Inequalities",
          summary:
            "Solve like an equation, flip the sign when dividing by a negative, and list integer solutions.",
          resources: [
            video(
              `${youtube("saASveF7jlY")}&list=PLJ6MxZJs9Ht-j0UYSrlbwW8jN4kY7ODKL&index=26`
            ),
          ],
          askPrompt:
            "How do I list the integers n that satisfy −3 ≤ 2n + 1 < 7?",
        },
      ],
    },
    {
      id: "speed-distance-time",
      title: "Speed, Distance, Time",
      accentClass: "from-rose-700 to-red-600",
      skills: [
        {
          id: "sdt-worded",
          title: "Speed, distance, time — worded problems",
          shortTitle: "SDT worded",
          summary:
            "Use the D-S-T triangle, convert minutes to hours and find average speeds.",
          resources: [video(youtube("dHVK7IeLGT8"))],
          askPrompt:
            "How long does it take to travel 18 km at 24 km/h, in minutes?",
        },
        {
          id: "sdt-graphs",
          title: "Speed, distance, time — graphs",
          shortTitle: "SDT graphs",
          summary:
            "Read distance–time graphs: flat means stopped, steeper means faster, gradient = speed.",
          resources: [video(youtube("UsmhVCjfzYQ"))],
          askPrompt: "How do I work out speed from a distance–time graph?",
        },
      ],
    },
    {
      id: "similar-shapes",
      title: "Similar Shapes",
      accentClass: "from-blue-700 to-indigo-600",
      skills: [
        {
          id: "similar-area",
          title: "Area in similar shapes",
          shortTitle: "Similar shapes",
          summary:
            "Lengths scale by k, areas by k² — and work backwards from areas to lengths.",
          resources: [
            worksheet(
              "https://corbettmaths.com/2019/09/05/similar-shapes-sides-practice-questions/",
              "Corbettmaths practice"
            ),
          ],
          askPrompt:
            "Two similar shapes have a length scale factor of 3. How many times bigger is the area?",
        },
      ],
    },
  ],
};
