// Saaras v4 understands all 23; Bulbul v4 Flash speaks 11 of them. Others get on-screen questions only.
export const languages = [
  { code: "en-IN", name: "English", native: "English", voice: "neha_en_customer" },
  { code: "hi-IN", name: "Hindi", native: "हिन्दी", voice: "aarti_hi_customer" },
  { code: "bn-IN", name: "Bengali", native: "বাংলা", voice: "roopa_bn_conversational" },
  { code: "te-IN", name: "Telugu", native: "తెలుగు", voice: "kavitha_te_conversation" },
  { code: "mr-IN", name: "Marathi", native: "मराठी", voice: "nilesh_mr_conversation" },
  { code: "ta-IN", name: "Tamil", native: "தமிழ்", voice: "nila_ta_customer" },
  { code: "gu-IN", name: "Gujarati", native: "ગુજરાતી", voice: "pooja_gu_customer" },
  { code: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ", voice: "sahana_kn_customer" },
  { code: "ml-IN", name: "Malayalam", native: "മലയാളം", voice: "sreejith_ml_customer" },
  { code: "od-IN", name: "Odia", native: "ଓଡ଼ିଆ", voice: "ipsita_or_customer" },
  { code: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ", voice: "jaspal_pa_banking" },
  { code: "as-IN", name: "Assamese", native: "অসমীয়া", voice: null },
  { code: "ur-IN", name: "Urdu", native: "اردو", voice: null },
  { code: "ne-IN", name: "Nepali", native: "नेपाली", voice: null },
  { code: "kok-IN", name: "Konkani", native: "कोंकणी", voice: null },
  { code: "ks-IN", name: "Kashmiri", native: "کٲشُر", voice: null },
  { code: "sd-IN", name: "Sindhi", native: "सिन्धी", voice: null },
  { code: "sa-IN", name: "Sanskrit", native: "संस्कृतम्", voice: null },
  { code: "sat-IN", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", voice: null },
  { code: "mni-IN", name: "Manipuri", native: "ꯃꯤꯇꯩꯂꯣꯟ", voice: null },
  { code: "brx-IN", name: "Bodo", native: "बड़ो", voice: null },
  { code: "mai-IN", name: "Maithili", native: "मैथिली", voice: null },
  { code: "doi-IN", name: "Dogri", native: "डोगरी", voice: null },
] as const;

export type Lang = (typeof languages)[number]["code"];
export const language = (code: string) => languages.find((l) => l.code === code);
