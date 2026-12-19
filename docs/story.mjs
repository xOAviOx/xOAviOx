// Scene times are the camera timestamps in the film. "start" is the actual IST hour.
export const scenes = [
  {
    key: "morning",
    start: 6,
    time: "07:12",
    name: "First light",
    caption: "morning already?",
    jp: "早朝",
    dark: "#ffe0a0",
    light: "#a45814",
    alt: "Coffee at the open window in early sunshine.",
    sentence: "i’m avi. i taught a phone to [count reps] and a webcam to [play music].",
    projects: [
      ["plumb","Plumb","barbell tracking on a phone"],
      ["hawa","HAWA","a synth you play in the air"],
      ["folio","Folio","résumé to personal website"]
    ]
  },
  {
    key: "roof",
    start: 12,
    time: "14:06",
    name: "Rooftop",
    caption: "out of office.",
    jp: "屋上",
    dark: "#95d6ff",
    light: "#006eaa",
    alt: "Taking a break beneath towering summer clouds.",
    sentence: "i’m avi. i mapped [city heat from space] and turned [my campus into a game].",
    projects: [
      ["sheetalAI","SheetalAI","heat maps from satellite data"],
      ["bmu-3d-campus-tour","BMU Campus Explorer","a 3D campus treasure hunt"],
      ["arenaIQ","ArenaIQ","head-to-head math battles"]
    ]
  },
  {
    key: "train",
    start: 17,
    time: "18:42",
    name: "Last train home",
    caption: "taking the long way home.",
    jp: "終電",
    dark: "#ffae76",
    light: "#b45516",
    alt: "On a train crossing the river at sunset.",
    sentence: "i’m avi. i put [a language model in a tab] and [a tiny cloud on one server].",
    projects: [
      ["tabby","Tabby","19 handwritten GPU kernels"],
      ["gantry","Gantry","zero-downtime deploys"],
      ["yap-lang","yap-lang","a language built on slang"]
    ]
  },
  {
    key: "night",
    start: 20,
    time: "23:47",
    name: "After hours",
    caption: "just one more commit.",
    jp: "深夜",
    dark: "#bdb7ff",
    light: "#6341ae",
    alt: "Coding by the open window above the city.",
    sentence: "i’m avi. i [run coding agents in parallel] and [edit video by deleting words].",
    projects: [
      ["maestro","Maestro","one Git worktree per agent"],
      ["aicut","aicut","edit video like a text file"],
      ["rivet","Rivet","a coding agent for your terminal"]
    ]
  },
  {
    key: "sleep",
    start: 2,
    time: "03:18",
    name: "Lights out",
    caption: "fell asleep again.",
    jp: "雨音",
    dark: "#c2aaff",
    light: "#7547ac",
    alt: "Asleep beside the keyboard as the rain comes down.",
    sentence: "i’m avi. i built [a paper hedge fund] and [workflows that wake up after a crash].",
    projects: [
      ["ai-hedge-fund","AI Hedge Fund","simulated trades with live data"],
      ["keel","Keel","jobs that resume after a crash"],
      ["optera","Optera","options risk in Hinglish"]
    ]
  }
]

const localHour = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata'
})
export function atTime(now = new Date()) {
  const hour = Number(localHour.format(now))
  return scenes.findIndex(({ start }, i) => {
    const next = scenes[(i + 1) % scenes.length].start
    return start < next ? hour >= start && hour < next : hour >= start || hour < next
  })
}

export const repoURL = name => 'https://github.com/xOAviOx/' + name
export function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
export function intro({sentence, projects}) {
  let index = 0
  return escape(sentence).replace(/\[([^\]]+)\]/g, (_, words) => {
    const [repo, name, detail] = projects[index++]
    return '<a href="' + repoURL(repo) + '" title="' + escape(name + ' — ' + detail) + '">' + words + '</a>'
  })
}
