"use client";

import { useMemo, useState } from "react";
import { Crown, Eye, KeyRound, TreePine, Sparkles, BookOpen, Library } from "lucide-react";
import { supabase } from "../lib/supabase";

const ARCANA = [
  "The Fool","The Magician","The High Priestess","The Empress","The Emperor",
  "The Hierophant","The Lovers","The Chariot","Strength","The Hermit",
  "Wheel of Fortune","Justice","The Hanged Man","Death","Temperance",
  "The Devil","The Tower","The Star","The Moon","The Sun","Judgement","The World"
];

const MASKS = [
  "Flame-Bearer","Stone-Keeper","Twin-Voice","Vessel","Sovereign","Weaver",
  "Scale","Depthwalker","Arrow","Architect","Breaker","Tide-Singer"
];

const SHIELDS = [
  "Gate","Mirror","Shadow","Vessel","Blade","Path","Tide","Weaver",
  "Stone","Anchor","Beacon","Flame"
];

const CORE_SIX = ["Spark","Seed","Veil","Loom","Echo","Crown"];

const POSITION_META = {
  Crown: { subtitle: "Governing Truth", icon: Crown },
  Witness: { subtitle: "Revelation", icon: Eye },
  Gateway: { subtitle: "Initiation", icon: KeyRound },
  Root: { subtitle: "Becoming", icon: TreePine },
};

const ARCANA_MEANINGS: Record<string, string> = {
  "The Fool": "beginning, trust, sacred risk",
  "The Magician": "will, manifestation, directed force",
  "The High Priestess": "mystery, inner knowing, sacred concealment",
  "The Empress": "growth, nourishment, embodied creation",
  "The Emperor": "authority, order, sovereignty",
  "The Hierophant": "sacred teaching, tradition, transmission",
  "The Lovers": "alignment, union, consequential choice",
  "The Chariot": "momentum, discipline, command",
  "Strength": "courage, restraint, inner mastery",
  "The Hermit": "solitude, wisdom, inward guidance",
  "Wheel of Fortune": "cycles, fate, turning pattern",
  "Justice": "truth, balance, accountability",
  "The Hanged Man": "pause, surrender, transformed perspective",
  "Death": "ending, release, transformation",
  "Temperance": "harmony, healing, integration",
  "The Devil": "attachment, distortion, entanglement",
  "The Tower": "rupture, revelation, collapse",
  "The Star": "hope, renewal, guidance",
  "The Moon": "mystery, intuition, undercurrents",
  "The Sun": "illumination, vitality, open truth",
  "Judgement": "awakening, reckoning, sacred recall",
  "The World": "completion, wholeness, fulfillment",
};

const ARCANA_REVERSED_MEANINGS: Record<string, string> = {
  "The Fool": "hesitation before the threshold, mistrust of the leap, or a beginning delayed",
  "The Magician": "misdirected will, blocked manifestation, or force scattered instead of focused",
  "The High Priestess": "sealed knowing, intuition ignored, or mystery distorted by overreaching",
  "The Empress": "stalled growth, depleted nourishment, or creation hindered by imbalance",
  "The Emperor": "rigidity, unstable authority, or structure turning controlling or brittle",
  "The Hierophant": "strained tradition, rejected guidance, or sacred order losing its coherence",
  "The Lovers": "misalignment, divided values, or a choice avoided rather than embodied",
  "The Chariot": "scattered momentum, misdirected drive, or force without clear command",
  "Strength": "inner strain, courage tested, or power weakened by self-doubt",
  "The Hermit": "withdrawal becoming isolation, guidance obscured, or wisdom withheld",
  "Wheel of Fortune": "resistance to change, stalled turning, or cyclical strain",
  "Justice": "imbalance, obscured truth, or consequence delayed or avoided",
  "The Hanged Man": "suspension without insight, stalled surrender, or pause without transformation",
  "Death": "resistance to necessary ending, delayed release, or clinging to expired form",
  "Temperance": "disharmony, poor blending, or healing obstructed by excess or imbalance",
  "The Devil": "loosening of bondage, exposure of unhealthy ties, or distorted desire becoming visible",
  "The Tower": "internal collapse, resisted upheaval, or revelation building beneath the surface",
  "The Star": "dimmed hope, disrupted renewal, or guidance hard to trust",
  "The Moon": "confusion thickening, intuition distorted, or hidden currents becoming unstable",
  "The Sun": "clouded clarity, muted vitality, or truth struggling to fully break through",
  "Judgement": "the call resisted, awakening delayed, or reckoning postponed",
  "The World": "incomplete closure, near-completion, or a cycle not yet fully sealed",
};

const MASK_MEANINGS: Record<string, string> = {
  "Flame-Bearer": "fire, ignition, sacred beginning",
  "Stone-Keeper": "earth, grounding, endurance",
  "Twin-Voice": "duality, choice, mirrored paths",
  "Vessel": "emotion, depth, inward holding",
  "Sovereign": "authority, presence, rightful power",
  "Weaver": "fate, pattern, invisible design",
  "Scale": "balance, integration, recalibration",
  "Depthwalker": "shadow, reclamation, descent",
  "Arrow": "truth, clarity, precision",
  "Architect": "structure, design, formation",
  "Breaker": "innovation, disruption, rupture",
  "Tide-Singer": "release, flow, surrender",
};

const SHIELD_MEANINGS: Record<string, string> = {
  Gate: "entry, threshold, crossing",
  Mirror: "reflection, recognition, return",
  Shadow: "depth, concealment, buried truth",
  Vessel: "containment, holding, carrying",
  Blade: "severance, distinction, boundary",
  Path: "direction, route, unfolding course",
  Tide: "rhythm, cycle, emotional timing",
  Weaver: "integration, synthesis, joining",
  Stone: "stability, endurance, firmness",
  Anchor: "grounding, centering, settling",
  Beacon: "illumination, signal, guidance",
  Flame: "activation, quickening, motion",
};

const CORE_MEANINGS: Record<string, string> = {
  Spark: "The spread is in ignition.",
  Seed: "The spread is in formation.",
  Veil: "The spread is veiled.",
  Loom: "The spread is weaving together.",
  Echo: "The spread is repeating.",
  Crown: "The spread is approaching completion.",
};

const CORE_KEEPER_TONE: Record<string, string> = {
  Spark: "Spark moves through this field as quickening force. What appears here is not dormant; it is catching, awakening, and pressing toward first motion.",
  Seed: "Seed governs this field as formation beneath visibility. The deeper pattern is not yet finished, but it is alive, rooting itself below the surface of certainty.",
  Veil: "Veil falls across this field as sacred obscuration. Not all that is true is ready for full exposure, and the reading must be held with restraint, patience, and reverence for what remains hidden.",
  Loom: "Loom governs this field as woven design. The chambers do not stand apart; they bind into one pattern, and their deeper meaning emerges through relation rather than isolation.",
  Echo: "Echo resounds through this field as return. What appears here is not merely present tense, but recurrence, unfinished pattern, and truth returning until it is fully met.",
  Crown: "Crown seals this field in completion. The pattern is no longer only forming; it is ripening toward culmination, authority, and final recognizable shape.",
};

type PositionName = "Crown" | "Witness" | "Gateway" | "Root";

type PositionValue = {
  arcana: string;
  arcanaOrientation: "upright" | "reversed";
  mask: string;
  shield: string;
};

type Reading = {
  question: string;
  notes: string;
  core: string;
  positions: Record<PositionName, PositionValue>;
};

function createEmptyReading(): Reading {
  return {
    question: "",
    notes: "",
    core: "",
    positions: {
      Crown: { arcana: "", arcanaOrientation: "upright", mask: "", shield: "" },
      Witness: { arcana: "", arcanaOrientation: "upright", mask: "", shield: "" },
      Gateway: { arcana: "", arcanaOrientation: "upright", mask: "", shield: "" },
      Root: { arcana: "", arcanaOrientation: "upright", mask: "", shield: "" },
    },
  };
}

function detectStopRules(reading: Reading): string[] {
  const rules: string[] = [];

  const checkTriple = (name: PositionName, a: string, m: string, s: string) => {
    const trio = [a, m, s];
    const depth = ["The Moon", "Depthwalker", "Shadow"].filter((x) => trio.includes(x)).length;
    const structure = ["The Emperor", "Sovereign", "Stone"].filter((x) => trio.includes(x)).length;
    const movement = ["The Fool", "Flame-Bearer", "Gate", "The Chariot", "Path", "Arrow"].filter((x) => trio.includes(x)).length;

    if (depth === 3 || structure === 3 || movement >= 3) {
      rules.push(`${name} holds a Triple Alignment and must be treated as load-bearing.`);
    }
  };

  (Object.keys(reading.positions) as PositionName[]).forEach((name) => {
    const p = reading.positions[name];
    if (p.arcana && p.mask && p.shield) checkTriple(name, p.arcana, p.mask, p.shield);
  });

  if (reading.core === "Veil") rules.push("Veil falls across the spread, reducing certainty and requiring restraint.");
  if (reading.core === "Echo") rules.push("Echo resounds through the spread, making repetition interpretive priority.");
  if (reading.core === "Crown") rules.push("Crown seals the spread with culmination, gravity, and ripening consequence.");

  return rules;
}

function detectCombinations(reading: Reading): string[] {
  const pool = [
    reading.core,
    ...Object.values(reading.positions).flatMap((p) => [p.arcana, p.mask, p.shield]),
  ].filter(Boolean);

  const hits: string[] = [];

  const combos = [
    { cards: ["The Moon", "Shadow"], text: "The Moon joined to Shadow marks hidden truth, submerged feeling, and underlayer revelation." },
    { cards: ["The Emperor", "Sovereign"], text: "The Emperor joined to Sovereign marks rightful authority, command, and structured presence." },
    { cards: ["Death", "Blade"], text: "Death joined to Blade marks a necessary severance, release, or clean ending." },
    { cards: ["The Fool", "Gate"], text: "The Fool joined to Gate marks a true threshold, a first crossing, and a beginning that must be entered." },
    { cards: ["Temperance", "Weaver"], text: "Temperance joined to Weaver marks integration, healing, and the binding of separate threads into one design." },
    { cards: ["Judgement", "Beacon"], text: "Judgement joined to Beacon marks awakening by signal, a call that can no longer be ignored." },
  ];

  combos.forEach((combo) => {
    if (combo.cards.every((c) => pool.includes(c))) hits.push(combo.text);
  });

  return hits;
}

function detectClusters(reading: Reading): string[] {
  const pool = Object.values(reading.positions).flatMap((p) => [p.arcana, p.mask, p.shield]).filter(Boolean);
  const clusters: string[] = [];

  const themes = {
    Depth: ["The Moon", "Shadow", "Depthwalker", "Vessel", "The High Priestess"],
    Structure: ["The Emperor", "Architect", "Stone", "Anchor", "Justice", "Sovereign"],
    Movement: ["The Fool", "The Chariot", "Path", "Gate", "Flame-Bearer", "Arrow"],
    Transformation: ["Death", "The Tower", "Breaker", "Blade", "Tide-Singer"],
    Integration: ["Temperance", "Weaver", "Scale", "The World"],
    Illumination: ["The Sun", "Beacon", "Judgement", "Mirror", "Arrow"],
  };

  Object.entries(themes).forEach(([name, cards]) => {
    const hits = cards.filter((c) => pool.includes(c));
    if (hits.length >= 3) {
      clusters.push(`${name} cluster active: ${hits.join(", ")}.`);
    }
  });

  return clusters;
}

function enhanceSectionVoice(name: PositionName, arcana: string, mask: string, shield: string): string {
  const trio = [arcana, mask, shield];
  const notes: string[] = [];

  const depth = ["The Moon", "Depthwalker", "Shadow"].filter((x) => trio.includes(x)).length;
  const structure = ["The Emperor", "Sovereign", "Stone"].filter((x) => trio.includes(x)).length;
  const movement = ["The Fool", "Flame-Bearer", "Gate", "The Chariot", "Path", "Arrow"].filter((x) => trio.includes(x)).length;

  if (depth === 3) notes.push(`${name} carries a depth alignment and should be read as an underlayer chamber, not a surface statement.`);
  if (structure === 3) notes.push(`${name} carries a structure alignment and should be treated as load-bearing.`);
  if (movement >= 3) notes.push(`${name} carries a movement alignment and marks a chamber of active threshold or directed progression.`);

  if (trio.includes("The Moon") && trio.includes("Shadow")) {
    notes.push(`${name} is intensified by a Moon–Shadow undercurrent, suggesting concealed truth, submerged feeling, or underworld disclosure.`);
  }

  if (trio.includes("The Emperor") && trio.includes("Sovereign")) {
    notes.push(`${name} is intensified by an Emperor–Sovereign current, emphasizing rightful authority, command, and embodied presence.`);
  }

  if (trio.includes("Death") && trio.includes("Blade")) {
    notes.push(`${name} is intensified by a Death–Blade current, marking necessary severance, release, or clean ending.`);
  }

  if (trio.includes("The Fool") && trio.includes("Gate")) {
    notes.push(`${name} is intensified by a Fool–Gate current, marking a threshold that must be entered rather than merely observed.`);
  }

  if (trio.includes("Temperance") && trio.includes("Weaver")) {
    notes.push(`${name} is intensified by a Temperance–Weaver current, pointing toward integration, healing, and coherent joining.`);
  }

  return notes.length ? " " + notes.join(" ") : "";
}

function SelectField({
  value,
  options,
  onChange,
  placeholder,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-3 text-stone-100"
    >
      <option value="">{placeholder}</option>
      {options.map((item, index) => (
        <option key={`${item}-${index}`} value={item}>
          {item}
        </option>
      ))}
    </select>
  );
}

function PositionCard({
  name,
  value,
  onChange,
}: {
  name: PositionName;
  value: PositionValue;
  onChange: (next: PositionValue) => void;
}) {
  const meta = POSITION_META[name];
  const Icon = meta.icon;

  return (
    <div className="rounded-2xl border border-stone-700/40 bg-stone-950/70 p-5 shadow-xl">
      <div className="mb-3 flex items-center gap-3 text-xl font-semibold text-stone-100">
        <Icon className="h-5 w-5 text-amber-300" />
        <span>{name}</span>
        <span className="rounded-full bg-amber-200/10 px-3 py-1 text-sm text-amber-200">
          {meta.subtitle}
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <SelectField
          value={value.arcana}
          options={ARCANA}
          onChange={(v) => onChange({ ...value, arcana: v })}
          placeholder="Arcana"
        />
        <SelectField
          value={value.arcanaOrientation}
          options={["upright", "reversed"]}
          onChange={(v) => onChange({ ...value, arcanaOrientation: v as "upright" | "reversed" })}
          placeholder="Orientation"
        />
        <SelectField
          value={value.mask}
          options={MASKS}
          onChange={(v) => onChange({ ...value, mask: v })}
          placeholder="Mask"
        />
        <SelectField
          value={value.shield}
          options={SHIELDS}
          onChange={(v) => onChange({ ...value, shield: v })}
          placeholder="Shield"
        />
      </div>
    </div>
  );
}

export default function Home() {
  const [reading, setReading] = useState<Reading>(createEmptyReading());
  const [tab, setTab] = useState<"reading" | "results" | "library">("reading");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const results = useMemo(() => {
    const section = (name: PositionName) => {
      const p = reading.positions[name];
      if (!p.arcana || !p.mask || !p.shield) return "Complete this chamber to generate synthesis.";
      const arcanaLabel = p.arcanaOrientation === "reversed" ? `${p.arcana} reversed` : p.arcana;
      return `${name}: ${arcanaLabel} — ${ARCANA_MEANINGS[p.arcana]}, expressed through ${MASK_MEANINGS[p.mask]}, and carried by ${SHIELD_MEANINGS[p.shield]}.`;
    };

    return {
      Crown: section("Crown"),
      Witness: section("Witness"),
      Gateway: section("Gateway"),
      Root: section("Root"),
      spread: reading.core
        ? `Core Six override: ${reading.core}. ${CORE_MEANINGS[reading.core]}`
        : "Select a Core Six card to generate the spread-wide synthesis.",
    };
  }, [reading]);

  const keeper = useMemo(() => {
    const complete =
      reading.core &&
      Object.values(reading.positions).every((p) => p.arcana && p.mask && p.shield);

    if (!complete) return "Complete all four chambers and the Core Six to receive the Keeper synthesis.";

    const crownArcana = reading.positions.Crown.arcanaOrientation === "reversed"
      ? `${reading.positions.Crown.arcana} reversed`
      : reading.positions.Crown.arcana;

    const crownArcanaMeaning =
      reading.positions.Crown.arcanaOrientation === "reversed"
        ? ARCANA_REVERSED_MEANINGS[reading.positions.Crown.arcana] || ARCANA_MEANINGS[reading.positions.Crown.arcana]
        : ARCANA_MEANINGS[reading.positions.Crown.arcana];

    const coreKeeperVoice = CORE_KEEPER_TONE[reading.core] || CORE_MEANINGS[reading.core];
    const stopRules = detectStopRules(reading);
    const combinations = detectCombinations(reading);
    const clusters = detectClusters(reading);

    const stopVoice = stopRules.length
      ? ` Stop Rule(s): ${stopRules.join(" ")}`
      : "";

    const comboVoice = combinations.length
      ? ` Special Combination(s): ${combinations.join(" ")}`
      : "";

    const clusterVoice = clusters.length
      ? ` Pattern Cluster(s): ${clusters.join(" ")}`
      : "";

    return `Keeper Synthesis: The Crown declares ${crownArcana} as the governing law over this field, carrying a current of ${crownArcanaMeaning}. The Witness unveils a current of ${reading.positions.Witness.mask.toLowerCase()}, showing what can no longer remain hidden. The Gateway opens through ${reading.positions.Gateway.mask.toLowerCase()}, marking the threshold now asking to be crossed. The Root gathers itself through ${reading.positions.Root.mask.toLowerCase()}, revealing what is already taking form beneath the visible matter. ${coreKeeperVoice}${stopVoice}${comboVoice}${clusterVoice} Read this spread as one body of revelation: what governs above, reveals within, opens before, and becomes below.`;
  }, [reading]);

  const speakText = (textToRead: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Speech is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-950 via-neutral-950 to-stone-900 text-stone-100">
      <div className="mx-auto max-w-7xl p-6">
        <div className="mb-6 rounded-[2rem] border border-amber-200/10 bg-stone-950/80 p-6 shadow-2xl">
          <div className="flex items-center gap-3 text-3xl text-amber-100">
            <Sparkles className="h-7 w-7 text-amber-300" />
            The Oracle of the Twelvefold Keeper
          </div>
          <p className="mt-2 max-w-3xl text-stone-400">
            Starter app MVP with a guided reading builder, official spread, synthesis engine, and codex library.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          {["reading", "results", "library"].map((value) => (
            <button
              key={value}
              onClick={() => setTab(value as "reading" | "results" | "library")}
              className={`rounded-xl px-4 py-2 ${
                tab === value ? "bg-amber-200/15 text-amber-100" : "bg-stone-900 text-stone-300"
              }`}
            >
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>

        {tab === "reading" && (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
              <div className="rounded-[1.75rem] border border-amber-200/10 bg-stone-950/80 p-6 shadow-2xl">
                <h2 className="mb-4 text-2xl text-amber-100">New Reading</h2>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-stone-300">Question or intention</label>
                    <input
                      value={reading.question}
                      onChange={(e) => setReading((r) => ({ ...r, question: e.target.value }))}
                      placeholder="What is this reading about?"
                      className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-3 text-stone-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-stone-300">Core Six — Override</label>
                    <SelectField
                      value={reading.core}
                      options={[...CORE_SIX]}
                      onChange={(v) => setReading((r) => ({ ...r, core: v }))}
                      placeholder="One card only"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm text-stone-300">Notes</label>
                  <textarea
                    value={reading.notes}
                    onChange={(e) => setReading((r) => ({ ...r, notes: e.target.value }))}
                    placeholder="Optional reading notes..."
                    className="min-h-[90px] w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-3 text-stone-100"
                  />
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={async () => {
                      const crown = reading.positions.Crown;
                      const witness = reading.positions.Witness;
                      const gateway = reading.positions.Gateway;
                      const root = reading.positions.Root;

                      const crownText =
                        crown.arcana && crown.mask && crown.shield
                          ? `Crown: ${ARCANA_MEANINGS[crown.arcana]}, expressed through ${MASK_MEANINGS[crown.mask]}, and carried by ${SHIELD_MEANINGS[crown.shield]}.`
                          : "";

                      const witnessText =
                        witness.arcana && witness.mask && witness.shield
                          ? `Witness: ${ARCANA_MEANINGS[witness.arcana]}, expressed through ${MASK_MEANINGS[witness.mask]}, and carried by ${SHIELD_MEANINGS[witness.shield]}.`
                          : "";

                      const gatewayText =
                        gateway.arcana && gateway.mask && gateway.shield
                          ? `Gateway: ${ARCANA_MEANINGS[gateway.arcana]}, expressed through ${MASK_MEANINGS[gateway.mask]}, and carried by ${SHIELD_MEANINGS[gateway.shield]}.`
                          : "";

                      const rootText =
                        root.arcana && root.mask && root.shield
                          ? `Root: ${ARCANA_MEANINGS[root.arcana]}, expressed through ${MASK_MEANINGS[root.mask]}, and carried by ${SHIELD_MEANINGS[root.shield]}.`
                          : "";

                      const spreadText = reading.core
                        ? `Core Six override: ${reading.core}. ${CORE_MEANINGS[reading.core]}`
                        : "";

                      const keeperText =
                        reading.core &&
                        Object.values(reading.positions).every((p) => p.arcana && p.mask && p.shield)
                          ? `The spread is governed by ${reading.positions.Crown.arcana}, revealed through ${reading.positions.Witness.mask}, initiated through ${reading.positions.Gateway.mask}, and becoming through ${reading.positions.Root.mask}. ${CORE_MEANINGS[reading.core]} Keeper charge: read the spread as one body, not four fragments.`
                          : "";

                      const { error } = await supabase.from("readings").insert({
                        question: reading.question,
                        notes: reading.notes,
                        core: reading.core,
                        crown_arcana: crown.arcana,
                        crown_mask: crown.mask,
                        crown_shield: crown.shield,
                        witness_arcana: witness.arcana,
                        witness_mask: witness.mask,
                        witness_shield: witness.shield,
                        gateway_arcana: gateway.arcana,
                        gateway_mask: gateway.mask,
                        gateway_shield: gateway.shield,
                        root_arcana: root.arcana,
                        root_mask: root.mask,
                        root_shield: root.shield,
                        crown_text: crownText,
                        witness_text: witnessText,
                        gateway_text: gatewayText,
                        root_text: rootText,
                        spread_text: spreadText,
                        keeper_text: keeperText,
                      });

                      if (error) {
                        alert(`Save failed: ${error.message}`);
                      } else {
                        alert("Reading saved to Supabase.");
                      }
                    }}
                    className="rounded-xl bg-amber-200/15 px-4 py-2 text-amber-100 hover:bg-amber-200/25"
                  >
                    Save Reading
                  </button>

                  <button
                    onClick={() => setReading(createEmptyReading())}
                    className="rounded-xl bg-stone-200 px-4 py-2 text-stone-950 hover:bg-stone-300"
                  >
                    Clear Reading
                  </button>
                </div>
              </div>

              <div className="grid gap-5">
                {(Object.keys(reading.positions) as PositionName[]).map((name) => (
                  <PositionCard
                    key={name}
                    name={name}
                    value={reading.positions[name]}
                    onChange={(next) =>
                      setReading((r) => ({
                        ...r,
                        positions: { ...r.positions, [name]: next },
                      }))
                    }
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/10 bg-stone-950/70 p-6">
              <div className="mb-4 flex items-center gap-2 text-amber-100">
                <BookOpen className="h-5 w-5 text-amber-300" />
                <span className="text-xl">Official Spread Layout</span>
              </div>

              {(Object.keys(POSITION_META) as PositionName[]).map((name) => (
                <div key={name} className="mb-4 rounded-xl border border-stone-800 bg-stone-900/60 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="font-semibold text-stone-100">{name}</div>
                    <div className="text-sm text-stone-400">{POSITION_META[name].subtitle}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {["Arcana", "Mask", "Shield"].map((label) => (
                      <div
                        key={label}
                        className="rounded-xl border border-amber-200/15 bg-stone-950/90 px-3 py-4 text-center text-sm text-stone-300"
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-amber-300/20 bg-amber-200/5 p-4 text-center">
                <div className="mb-2 font-semibold text-amber-100">Core Six — Override</div>
                <div className="mx-auto max-w-sm rounded-xl border border-amber-300/20 bg-stone-950/90 px-3 py-4 text-sm text-stone-300">
                  One Card Only
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "results" && (
          <div className="rounded-[1.75rem] border border-amber-200/10 bg-stone-950/80 p-6 shadow-2xl">
            <h2 className="mb-4 text-2xl text-amber-100">Synthesis Engine</h2>
            <div className="space-y-4">
              {(["Crown", "Witness", "Gateway", "Root"] as PositionName[]).map((name) => (
                <div key={name} className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
                  <h3 className="mb-2 text-lg font-semibold text-amber-100">{name} — Practical Synthesis</h3>
                  <p className="text-sm leading-7 text-stone-300">{results[name]}</p>
                </div>
              ))}
              <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
                <h3 className="mb-2 text-lg font-semibold text-amber-100">Spread-Wide Synthesis</h3>
                <p className="text-sm leading-7 text-stone-300">{results.spread}</p>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
                <h3 className="mb-2 text-lg font-semibold text-amber-100">Stop Rules & Combinations</h3>
                <div className="space-y-2 text-sm leading-7 text-stone-300">
                  {detectStopRules(reading).length === 0 && detectCombinations(reading).length === 0 && detectClusters(reading).length === 0 ? (
                    <p>No stop rules, combinations, or dominant clusters detected yet.</p>
                  ) : (
                    <>
                      {detectStopRules(reading).map((item, index) => (
                        <p key={`stop-${index}`}>• {item}</p>
                      ))}
                      {detectCombinations(reading).map((item, index) => (
                        <p key={`combo-${index}`}>• {item}</p>
                      ))}
                      {detectClusters(reading).map((item, index) => (
                        <p key={`cluster-${index}`}>• {item}</p>
                      ))}
                    </>
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-amber-300/20 bg-amber-200/5 p-4">
                <h3 className="mb-2 text-lg font-semibold text-amber-100">Keeper Synthesis — Codex Voice</h3>
                <p className="text-sm leading-7 text-stone-200">{keeper}</p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => speakText(keeper)}
                    className="rounded-xl bg-amber-200/15 px-4 py-2 text-amber-100 hover:bg-amber-200/25"
                  >
                    {isSpeaking ? "Reading..." : "Read Keeper Synthesis"}
                  </button>

                  <button
                    onClick={stopSpeaking}
                    className="rounded-xl bg-stone-800 px-4 py-2 text-stone-200 hover:bg-stone-700"
                  >
                    Stop Audio
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "library" && (
          <div className="rounded-[1.75rem] border border-amber-200/10 bg-stone-950/80 p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-2 text-amber-100">
              <Library className="h-5 w-5 text-amber-300" />
              <span className="text-2xl">Codex Library</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {[...ARCANA, ...MASKS, ...SHIELDS, ...CORE_SIX].map((item, index) => (
                <div key={`${item}-${index}`} className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
                  <div className="font-semibold text-amber-100">{item}</div>
                  <div className="mt-2 text-sm text-stone-300">
                    {ARCANA_MEANINGS[item] || MASK_MEANINGS[item] || SHIELD_MEANINGS[item] || CORE_MEANINGS[item]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
