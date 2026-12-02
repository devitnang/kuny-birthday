export interface PhotoCaption {
  title: string;
  caption: string;
  dateLabel: string;
}

export interface YoungPlaceholder {
  id: string;
  chapter: string;
  title: string;
  note: string;
  yearLabel: string;
}

export const BIRTHDAY_CONFIG = {
  recipientName: "Kuny",
  envelope: {
    promptTitle: "A little letter for you",
    clickHint: "✦ CLICK TO OPEN ✦",
    skipLabel: "SKIP INTRO →",
  },
  screenRecordPrompt: {
    eyebrow: "Keep This Moment",
    title: "Would you like to record your screen?",
    description:
      "Before you open the letter, feel free to start screen recording on your device if you want to save this memory.",
    closeLabel: "Close welcome banner",
  },
  letter: {
    eyebrow: "Special Birthday Delivery",
    greeting: "Dearest Kuny,",
    paragraphs: [
      "Happy Birthday to someone whose smile softens every ordinary day and turns simple moments into favorite memories.",
      "Looking at how far you have come — from your sweetest little childhood days to the grace, warmth, and light you carry right now — every chapter of your story deserves to be celebrated.",
      "May this new year bring you quiet mornings filled with peace, afternoons full of laughter, flowers in your hair, and everything your heart has been wishing for.",
    ],
    closing: "Warmest wishes on your special day,",
    signature: "Forever cheering for you ♥",
    enterButton: "Open Your Celebration",
  },
  hero: {
    eyebrow: "01 · A Celebration of You",
    title: "Happy Birthday Kuny",
    subtitle:
      "Every photograph holds a little piece of your warmth, your laughter, and the quiet magic you carry into every season.",
    scrollCta: "Scroll through the memories",
  },
  calendarSection: {
    eyebrow: "Date of Birth · 19-Jan",
    monthName: "January",
    monthShort: "JAN",
    birthDay: 19,
    birthMonthIndex: 0,
    dateBadge: "19 - Jan",
    zodiacLabel: "Capricorn",
    seasonLabel: "Winter Bloom",
    specialDays: {
      1: {
        badge: "New Year ✨",
        note: "January begins with fresh hopes and 18 days until Kuny's special day.",
      },
      14: {
        badge: "Counting Down",
        note: "Five quiet sleeps away from celebrating Kuny's favorite date.",
      },
      18: {
        badge: "Birthday Eve 🕯️",
        note: "Just one more page turn until 19 January arrives.",
      },
      19: {
        badge: "Date of Birth · 19-Jan 🎂",
        note: "Kuny's Birthday — brighter smiles, warm wishes, and a little extra magic today.",
      },
      20: {
        badge: "Day After 💐",
        note: "Carrying yesterday's birthday warmth into every day that follows.",
      },
    } satisfies Record<number, { badge: string; note: string }>,
    nextSectionCta: "Listen to Kuny's mixtape",
  },
  musicSection: {
    eyebrow: "For You · From Someone",
    title: "For the soft days",
    tapeLabel: "For the soft days",
    linerNoteLabel: "Liner Note",
    finishLabel: "Finish Mixtape",
    tracks: [
      {
        id: "track-01",
        code: "01",
        title: "The summer you were mine",
        artist: "Birthday Mix",
        linerNote: "A small soundtrack for the days that feel like home.",
        preset: "warm-chords" as const,
      },
      {
        id: "track-02",
        code: "02",
        title: "Happy birthday lullaby",
        artist: "Music Box",
        linerNote: "Soft chimes for sunlit afternoons, flower crowns, and sweet smiles.",
        preset: "birthday-box" as const,
      },
      {
        id: "track-03",
        code: "03",
        title: "Golden hour quiet",
        artist: "Kuny's Tape",
        linerNote: "Every quiet chapter ahead, wrapped in warmth and gentle light.",
        preset: "soft-lofi" as const,
      },
    ],
  },
  nowSection: {
    chapter: "02 · Present Days",
    title: "Kuny Right Now",
    subtitle:
      "Sunlit afternoons, pink blossoms, and the effortless glow of who you are today.",
    captions: {
      IMG_8295: {
        title: "Blossoms in Her Hair",
        caption: "A hand-woven crown of pink flowers on a soft afternoon.",
        dateLabel: "August 2026",
      },
      IMG_8296: {
        title: "Quiet Joy",
        caption: "Captured between laughter while everyone reached for their cameras.",
        dateLabel: "August 2026",
      },
      IMG_8341: {
        title: "Walking Into Golden Light",
        caption: "Open air, green lawns, and an unhurried weekend stroll.",
        dateLabel: "August 2026",
      },
      IMG_8374: {
        title: "Beneath the Wooden Arch",
        caption: "Stepping into the garden café under climbing vines and soft skies.",
        dateLabel: "August 2026",
      },
      IMG_9421: {
        title: "Blue Booth Smiles",
        caption: "A soft smile in the bright blue photo booth, sweet and effortlessly you.",
        dateLabel: "Present Day",
      },
    } satisfies Record<string, PhotoCaption>,
  },
  youngSection: {
    chapter: "03 · Earlier Chapters",
    title: "When Kuny Was Young",
    subtitle:
      "Before the world knew your name, there were tiny footsteps, bright curiosity, and the same gentle heart.",
    emptyHint:
      "Drop childhood photos into public/assets/images/young/ (.jpg, .png, or .webp) and they will appear here automatically.",
    tapInstruction: "Click me",
    replayLabel: "Replay Surprise",
    finalMessageTitle: "Packed with every little smile",
    finalMessageBody:
      "From traditional melodies and sunny road trips to ice cream grins, every chapter of young Kuny still shines in you today. Happy Birthday!",
    scrapbookNotes: [
      {
        id: "note-wish",
        label: "Birthday Wish",
        message: "May your days always feel as bright and carefree as your childhood smiles.",
        motif: "wax" as const,
      },
      {
        id: "note-memory",
        label: "Special Memory",
        message: "Tiny footsteps, wooden roneat notes, and laughter that filled the room.",
        motif: "flower" as const,
      },
      {
        id: "note-greeting",
        label: "Loving Note",
        message: "Forever grateful to watch you grow into someone so gentle and radiant.",
        motif: "cherry" as const,
      },
      {
        id: "note-keepsake",
        label: "Little Keepsake",
        message: "Best before: forever. Handle these sweet early memories with love.",
        motif: "star" as const,
      },
      {
        id: "note-smile",
        label: "Sweet Smile",
        message: "Your little-girl grin still lights up every room just the same.",
        motif: "wax" as const,
      },
      {
        id: "note-forever",
        label: "Golden Days",
        message: "Here is to keeping that playful, kind heart shining forever.",
        motif: "flower" as const,
      },
    ],
    captions: {
      IMG_9418: {
        title: "Traditional Grace",
        caption: "All smiles in purple silk with a flower behind her ear by the wooden roneat.",
        dateLabel: "Childhood Memory",
      },
      IMG_9419: {
        title: "Cool Little Traveler",
        caption: "Red shades, straw sun hat, and the sweetest peace sign along the way.",
        dateLabel: "Childhood Memory",
      },
      IMG_9420: {
        title: "Ice Cream Days",
        caption: "Bright eyes and a sweet grin waiting for a sundae treat.",
        dateLabel: "Little Kuny",
      },
    } satisfies Record<string, PhotoCaption>,
    placeholders: [
      {
        id: "young-1",
        chapter: "Memory I",
        title: "Little Footsteps",
        note: "Reserved for your earliest childhood smiles and sunlit backyard adventures.",
        yearLabel: "Early Years",
      },
      {
        id: "young-2",
        chapter: "Memory II",
        title: "Sweetest Daydreams",
        note: "Reserved for favorite storybooks, messy giggles, and birthday candles of yesterday.",
        yearLabel: "Growing Up",
      },
      {
        id: "young-3",
        chapter: "Memory III",
        title: "Becoming You",
        note: "Every small moment along the way quietly shaped the wonderful person you are today.",
        yearLabel: "Golden Days",
      },
    ] satisfies YoungPlaceholder[],
  },
  contactSection: {
    chapter: "04 · Birthday Guestbook",
    title: "Leave a Wish & Feedback",
    subtitle:
      "Write a birthday wish, favorite memory, or quick feedback — it sends straight to our Telegram celebration chat.",
    moods: [
      { id: "birthday", label: "Birthday Cheer", emoji: "🎂" },
      { id: "love", label: "Warm Love", emoji: "💐" },
      { id: "sparkle", label: "Sweet Memory", emoji: "✨" },
      { id: "letter", label: "Secret Note", emoji: "💌" },
    ] as const,
  },
} as const;
