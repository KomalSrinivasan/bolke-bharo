// Generated from the pre-event spike (sarvam-yearend/spike): answer boxes found by local geometry on the blank SBI form.
// box = [x0, y0, x1, y1] as fractions of the page. Questions are spoken by Bulbul in the chosen language.
export type FieldKind = "name" | "text" | "number" | "date" | "mobile" | "pan" | "pin" | "ifsc" | "aadhaar";
export type Lang = "te-IN" | "hi-IN";
export type FormField = { key: string; kind: FieldKind; box: [number, number, number, number]; ask: Record<Lang, string> };

export const forms = {
  sbi_aof: {
    title: "SBI account opening form",
    image: "/forms/sbi_aof.png",
    fields: [
  {
    "key": "Name",
    "kind": "name",
    "box": [
      0.1225,
      0.2668,
      0.9517,
      0.2799
    ],
    "ask": {
      "te-IN": "మీ పూర్తి పేరు చెప్పండి.",
      "hi-IN": "अपना पूरा नाम बताइए।"
    }
  },
  {
    "key": "Date of Birth",
    "kind": "date",
    "box": [
      0.1225,
      0.3312,
      0.2909,
      0.3449
    ],
    "ask": {
      "te-IN": "మీ పుట్టిన తేదీ చెప్పండి.",
      "hi-IN": "अपनी जन्म तिथि बताइए।"
    }
  },
  {
    "key": "No. of Dependents",
    "kind": "number",
    "box": [
      0.1434,
      0.419,
      0.1837,
      0.4327
    ],
    "ask": {
      "te-IN": "మీపై ఆధారపడినవారు ఎంతమంది?",
      "hi-IN": "आप पर कितने लोग निर्भर हैं?"
    }
  },
  {
    "key": "Country Name",
    "kind": "text",
    "box": [
      0.4271,
      0.4806,
      0.639,
      0.4937
    ],
    "ask": {
      "te-IN": "మీరు ఏ దేశంలో ఉంటారు?",
      "hi-IN": "आप किस देश में रहते हैं?"
    }
  },
  {
    "key": "Citizenship",
    "kind": "text",
    "box": [
      0.722,
      0.4806,
      0.9517,
      0.4937
    ],
    "ask": {
      "te-IN": "మీ పౌరసత్వం ఏమిటి?",
      "hi-IN": "आपकी नागरिकता क्या है?"
    }
  },
  {
    "key": "Organization's Name",
    "kind": "text",
    "box": [
      0.1773,
      0.6197,
      0.5173,
      0.6334
    ],
    "ask": {
      "te-IN": "మీరు పనిచేసే సంస్థ లేదా వ్యాపారం పేరు చెప్పండి.",
      "hi-IN": "आप जिस संस्था या कारोबार में काम करते हैं, उसका नाम बताइए।"
    }
  },
  {
    "key": "Designation/Profession",
    "kind": "text",
    "box": [
      0.6793,
      0.6203,
      0.9517,
      0.6334
    ],
    "ask": {
      "te-IN": "మీ వృత్తి ఏమిటి?",
      "hi-IN": "आपका पेशा क्या है?"
    }
  },
  {
    "key": "Annual Income Rs.",
    "kind": "number",
    "box": [
      0.1773,
      0.6631,
      0.5173,
      0.6762
    ],
    "ask": {
      "te-IN": "మీ సంవత్సర ఆదాయం ఎంత?",
      "hi-IN": "आपकी सालाना आमदनी कितनी है?"
    }
  },
  {
    "key": "PAN",
    "kind": "pan",
    "box": [
      0.0862,
      0.8729,
      0.2981,
      0.8865
    ],
    "ask": {
      "te-IN": "మీ పాన్ కార్డు నంబర్ చెప్పండి.",
      "hi-IN": "अपना पैन कार्ड नंबर बताइए।"
    }
  },
  {
    "key": "Mobile No.",
    "kind": "mobile",
    "box": [
      0.0919,
      0.9133,
      0.1531,
      0.9265
    ],
    "ask": {
      "te-IN": "మీ మొబైల్ నంబర్ చెప్పండి.",
      "hi-IN": "अपना मोबाइल नंबर बताइए।"
    }
  },
  {
    "key": "Date",
    "kind": "date",
    "box": [
      0.7478,
      0.1072,
      0.9162,
      0.1209
    ],
    "ask": {
      "te-IN": "ఈ రోజు తేదీ ఏమిటి?",
      "hi-IN": "आज की तारीख क्या है?"
    }
  }
] as FormField[],
  },
} as const;

export type FormId = keyof typeof forms;
