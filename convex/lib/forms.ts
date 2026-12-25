// Generated from the pre-event spike (sarvam-yearend/spike): answer boxes found by local geometry on the blank SBI form.
// box = [x0, y0, x1, y1] as fractions of the page. Questions per language live in questions.json.
export type FieldKind = "name" | "text" | "number" | "date" | "mobile" | "pan" | "pin" | "ifsc" | "aadhaar";
export type FormField = { key: string; kind: FieldKind; box: [number, number, number, number] };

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
    ]
  },
  {
    "key": "Date of Birth",
    "kind": "date",
    "box": [
      0.1225,
      0.3312,
      0.2909,
      0.3449
    ]
  },
  {
    "key": "No. of Dependents",
    "kind": "number",
    "box": [
      0.1434,
      0.419,
      0.1837,
      0.4327
    ]
  },
  {
    "key": "Country Name",
    "kind": "text",
    "box": [
      0.4271,
      0.4806,
      0.639,
      0.4937
    ]
  },
  {
    "key": "Citizenship",
    "kind": "text",
    "box": [
      0.722,
      0.4806,
      0.9517,
      0.4937
    ]
  },
  {
    "key": "Organization's Name",
    "kind": "text",
    "box": [
      0.1773,
      0.6197,
      0.5173,
      0.6334
    ]
  },
  {
    "key": "Designation/Profession",
    "kind": "text",
    "box": [
      0.6793,
      0.6203,
      0.9517,
      0.6334
    ]
  },
  {
    "key": "Annual Income Rs.",
    "kind": "number",
    "box": [
      0.1773,
      0.6631,
      0.5173,
      0.6762
    ]
  },
  {
    "key": "PAN",
    "kind": "pan",
    "box": [
      0.0862,
      0.8729,
      0.2981,
      0.8865
    ]
  },
  {
    "key": "Mobile No.",
    "kind": "mobile",
    "box": [
      0.0919,
      0.9133,
      0.1531,
      0.9265
    ]
  },
  {
    "key": "Date",
    "kind": "date",
    "box": [
      0.7478,
      0.1072,
      0.9162,
      0.1209
    ]
  }
] as FormField[],
  },
} as const;

export type FormId = keyof typeof forms;
