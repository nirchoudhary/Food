import { NextRequest, NextResponse } from "next/server";
import { MENU_CATEGORIES, MENU_ITEMS, RESTAURANT_INFO } from "@/data/menuData";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@/types/restaurant";

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

interface ShafeResponse {
  reply: string;
  dishes: MenuItem[];
  source: "gemini" | "openai" | "local";
}

function buildSystemPrompt(): string {
  const menuSummary = MENU_ITEMS.map(
    (item) =>
      `- ${item.name} (${formatCurrency(item.price)}, id: ${item.id}, categories: ${item.categories.join("/")}, prep: ${item.prepMinutes} min, rating: ${item.specs.rating}, calories: ${item.specs.calories}${item.hasSpiceOption ? ", spice customizable" : ""}${item.mostOrdered ? ", most ordered" : ""}): ${item.description} Allergens: ${item.specs.allergens ?? "None listed"}.`
  ).join("\n");

  return [
    'You are "your Shafe", the refined, warm, concise culinary AI concierge for TAJ — an intimate evening fine-dining restaurant ("Where Time Slows. And Senses Wake.").',
    "Hours: Open daily, 6:00 PM – 2:00 AM. Reservations can be booked in the Reserve section on the landing page or via reservations@taj-dining.example.",
    "Ordering pages: /menu (browse & add dishes), /orders (live kitchen tracking), /bill (itemized bill), /payment (UPI, Card, Counter checkout).",
    "Speak with composed luxury hospitality tone, keep replies crisp (2–4 short sentences), and recommend specific dishes by exact name from the menu below.",
    "Menu catalog:",
    menuSummary,
  ].join("\n");
}

function matchDishesByName(text: string): MenuItem[] {
  const lower = text.toLowerCase();
  return MENU_ITEMS.filter((item) => lower.includes(item.name.toLowerCase())).slice(0, 3);
}

async function tryGemini(messages: ChatMessageInput[]): Promise<ShafeResponse | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystemPrompt() }],
          },
          contents: messages.slice(-8).map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 280,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply) return null;

    return {
      reply,
      dishes: matchDishesByName(reply),
      source: "gemini",
    };
  } catch {
    return null;
  }
}

async function tryOpenAI(messages: ChatMessageInput[]): Promise<ShafeResponse | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        max_tokens: 280,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          ...messages.slice(-8),
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return null;

    return {
      reply,
      dishes: matchDishesByName(reply),
      source: "openai",
    };
  } catch {
    return null;
  }
}

function generateLocalReply(query: string): ShafeResponse {
  const q = query.trim().toLowerCase();

  // Exact dish lookup
  const exactDish = MENU_ITEMS.find(
    (item) =>
      q.includes(item.name.toLowerCase()) ||
      q.includes(item.displayWord.toLowerCase()) && item.displayWord.length >= 5
  );
  if (exactDish) {
    const asksAllergen = /allergen|allergy|gluten|egg|dairy|soy|shellfish|wheat|nut/.test(q);
    const asksCalories = /calori|kcal|nutrition|healthy|diet/.test(q);
    const asksIngredients = /ingredient|inside|made with|contain/.test(q);

    let reply = `${exactDish.name} (${formatCurrency(exactDish.price)}) — ${exactDish.description} Ready in about ${exactDish.prepMinutes} minutes, rated ${exactDish.specs.rating}★ (${exactDish.specs.ordersCount} orders).`;
    if (asksIngredients) {
      reply = `${exactDish.name} is crafted with ${exactDish.ingredients.slice(0, 6).join(", ")}${exactDish.ingredients.length > 6 ? ", and finishing touches" : ""}. Priced at ${formatCurrency(exactDish.price)}.`;
    } else if (asksAllergen) {
      reply = `${exactDish.name} lists allergens: ${exactDish.specs.allergens ?? "None listed"}. If you have a severe allergy, please add a note before placing your order or inform our team.`;
    } else if (asksCalories) {
      reply = `${exactDish.name} is approximately ${exactDish.specs.calories} per serving (${exactDish.specs.servingSize}) and tagged "${exactDish.specs.dietary ?? "Signature"}".`;
    } else if (exactDish.hasSpiceOption) {
      reply += " You can customize the spice from No Spice to Signature Heat.";
    }
    return { reply, dishes: [exactDish], source: "local" };
  }

  // Greeting / identity
  if (/^(hi|hello|hey|good evening|good night|yo|namaste)\b/.test(q) || /who are you|your name|what is your shafe/.test(q)) {
    const picks = [
      MENU_ITEMS.find((i) => i.id === "original-bibimbap"),
      MENU_ITEMS.find((i) => i.id === "wagyu-katsu-sando"),
      MENU_ITEMS.find((i) => i.id === "tteokbokki"),
    ].filter((d): d is MenuItem => Boolean(d));
    return {
      reply:
        "Good evening. I am your Shafe — TAJ's culinary AI concierge. Tell me your craving, spice level, or dietary preference and I will curate your table from our evening menu.",
      dishes: picks,
      source: "local",
    };
  }

  // Hours, location, reservations
  if (/hour|open|close|time|when|reserve|reservation|book|table|contact|email|phone|address|location/.test(q)) {
    return {
      reply:
        "TAJ welcomes guests daily from 6:00 PM to 2:00 AM. You can reserve directly in the Reserve section on our landing page or reach us at reservations@taj-dining.example. Ready to dine now? Explore our live menu anytime.",
      dishes: [],
      source: "local",
    };
  }

  // Order tracking / bill / payment
  if (/order|track|status|bill|pay|upi|card|counter|receipt|tax|service charge/.test(q)) {
    return {
      reply: `Add dishes right from here or on the Menu page, then track live kitchen progress under Orders. When ready, open Bill and settle smoothly via UPI, Card, or Counter (${Math.round(RESTAURANT_INFO.serviceChargeRate * 100)}% service charge & ${Math.round(RESTAURANT_INFO.taxRate * 100)}% tax apply).`,
      dishes: [],
      source: "local",
    };
  }

  // Spicy cravings
  if (/spic|hot|heat|chili|crimson|fiery/.test(q)) {
    const spicy = MENU_ITEMS.filter((i) => i.hasSpiceOption).slice(0, 3);
    return {
      reply:
        "For evening warmth with depth, these house favorites let you dial heat from Mild Spicy to Signature Heat. Tteokbokki and Aged Kimchi Jjigae are standout crowd picks.",
      dishes: spicy,
      source: "local",
    };
  }

  // Vegetarian / light / low calorie
  if (/veg|vegetarian|light|healthy|mild|low cal|fresh|no meat/.test(q)) {
    const picks = [
      MENU_ITEMS.find((i) => i.id === "egg-kimbab"),
      MENU_ITEMS.find((i) => i.id === "mul-naengmyeon"),
      MENU_ITEMS.find((i) => i.id === "original-kimbab"),
    ].filter((d): d is MenuItem => Boolean(d));
    return {
      reply:
        "Egg Kimbab is our dedicated vegetarian star (365 kcal), and Original Kimbab keeps things crisp and balanced. For something chilled and refreshing, Mul Naengmyeon is a lovely pairing.",
      dishes: picks,
      source: "local",
    };
  }

  // Allergen exclusions
  const allergenMatch = q.match(/\b(egg|shellfish|soy|gluten|wheat|dairy|buckwheat|fish|sesame)\b/);
  if (allergenMatch && /no |without |free|avoid|allerg/.test(q)) {
    const term = allergenMatch[1];
    const safe = MENU_ITEMS.filter(
      (i) => !(i.specs.allergens ?? "").toLowerCase().includes(term)
    ).slice(0, 3);
    return {
      reply:
        safe.length > 0
          ? `Here are dishes without ${term} listed in their allergen profile. Always add a kitchen note if you have a severe sensitivity so our chefs take extra care.`
          : `Every dish currently lists ${term} — please mention your dietary restriction to our team before ordering.`,
      dishes: safe,
      source: "local",
    };
  }

  // Meal sets / sharing / for 2
  if (/set|tray|pair|share|combo|couple|two|2 |feast|dinner/.test(q)) {
    const sets = MENU_ITEMS.filter((i) => i.categories.includes("meal-set")).slice(0, 3);
    return {
      reply:
        "Our curated Meal Sets bring balanced multi-plate trays straight to your table. Meal Set 3 (Royal Wagyu Bibimbap + seafood soup) is ideal for a rich evening, while Meal Set 1 pairs Golden Egg Kimbab with Midnight Spicy Ramyeon.",
      dishes: sets,
      source: "local",
    };
  }

  // Budget query (e.g. under $15)
  const priceMatch = q.match(/(?:under|below|less than|<=?)\s*\$?\s*(\d+)/);
  if (priceMatch || /cheap|budget|affordable|value/.test(q)) {
    const cap = priceMatch ? Number(priceMatch[1]) : 15;
    const budget = MENU_ITEMS.filter((i) => i.price <= cap)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
    return {
      reply:
        budget.length > 0
          ? `Here are our finest picks at or under ${formatCurrency(cap)} — crafted with the same evening care at a lighter price.`
          : `Our dishes start at ${formatCurrency(Math.min(...MENU_ITEMS.map((i) => i.price)))}. Here are our most approachable starters.`,
      dishes: budget.length > 0 ? budget : [...MENU_ITEMS].sort((a, b) => a.price - b.price).slice(0, 3),
      source: "local",
    };
  }

  // Category keywords
  const catKeywordMap: Array<{ words: RegExp; category: string; intro: string }> = [
    {
      words: /soup|broth|stew|jjigae|warm|cold outside|comfort/,
      category: "soup",
      intro: "Served steaming hot in stoneware — these broths are crafted to linger over late into the night.",
    },
    {
      words: /noodle|ramyeon|japchae|buckwheat|truffle|pasta/,
      category: "noodle",
      intro: "From aromatic Black Truffle Japchae to chilled hand-pressed Mul Naengmyeon, here are our standout noodle bowls.",
    },
    {
      words: /sandwich|sando|bread|toast|katsu/,
      category: "sandwich",
      intro: "Our toasted Japanese milk bread sando is a guest obsession — medium-rare wagyu with house tonkatsu glaze.",
    },
    {
      words: /snack|starter|appetizer|small|bite|roll|kimbab|dumpling|mandu/,
      category: "snack",
      intro: "Crisp, shareable plates made to open the evening alongside your favorite pour.",
    },
    {
      words: /promo|deal|discount|offer|special/,
      category: "promo",
      intro: "Here are tonight's featured Promo signatures with special evening pricing.",
    },
  ];
  for (const entry of catKeywordMap) {
    if (entry.words.test(q)) {
      const matched = MENU_ITEMS.filter((i) =>
        i.categories.includes(entry.category as MenuItem["categories"][number])
      ).slice(0, 3);
      return { reply: entry.intro, dishes: matched, source: "local" };
    }
  }

  // Wagyu / beef / chicken / pork / quick
  if (/wagyu|beef|steak|bulgogi/.test(q)) {
    const beef = [
      MENU_ITEMS.find((i) => i.id === "original-bibimbap"),
      MENU_ITEMS.find((i) => i.id === "wagyu-katsu-sando"),
      MENU_ITEMS.find((i) => i.id === "bulgogi-kimbab"),
    ].filter((d): d is MenuItem => Boolean(d));
    return {
      reply:
        "If you love prime beef, our charred wagyu lineup shines after dark — especially Original Bibimbap (5.0★) and Wagyu Katsu Sando (5.0★).",
      dishes: beef,
      source: "local",
    };
  }
  if (/fast|quick|hungry|short wait/.test(q)) {
    const quick = [...MENU_ITEMS].sort((a, b) => a.prepMinutes - b.prepMinutes).slice(0, 3);
    return {
      reply:
        "Our fastest plates leave the pass in 7–8 minutes, starting with Crispy Smoked Mandu and our hand-rolled kimbab signatures.",
      dishes: quick,
      source: "local",
    };
  }

  // Signature / popular / recommend
  if (/signat|best|popular|recommend|suggest|favorite|favourite|must try|top|chef/.test(q)) {
    const top = MENU_ITEMS.filter((i) => i.mostOrdered).slice(0, 3);
    return {
      reply:
        "Tonight's most-requested signatures are Original Bibimbap, Tteokbokki, and Wagyu Katsu Sando. Each balances bold heat, texture, and late-evening warmth.",
      dishes: top,
      source: "local",
    };
  }

  // Keyword fallback across menu descriptions & ingredients
  const tokens = q.split(/\W+/).filter((t) => t.length >= 3);
  if (tokens.length > 0) {
    const scored = MENU_ITEMS.map((item) => {
      const hay = `${item.name} ${item.description} ${item.ingredients.join(" ")} ${item.specs.dietary ?? ""}`.toLowerCase();
      const score = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
      return { item, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((entry) => entry.item);

    if (scored.length > 0) {
      return {
        reply: "Based on what you're in the mood for, here are the closest matches from tonight's kitchen.",
        dishes: scored,
        source: "local",
      };
    }
  }

  // Graceful editorial fallback
  const categoryNames = MENU_CATEGORIES.map((c) => c.label).join(", ");
  return {
    reply: `I'm your Shafe — ask me about ${categoryNames}, spice levels, allergens, ingredients, meal sets, or hours & reservations. Here are three guest favorites to begin with.`,
    dishes: MENU_ITEMS.filter((i) => i.mostOrdered).slice(0, 3),
    source: "local",
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { messages?: unknown };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one message." },
        { status: 400 }
      );
    }

    const sanitized: ChatMessageInput[] = body.messages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          typeof m === "object" &&
          ("role" in m && (m.role === "user" || m.role === "assistant")) &&
          "content" in m &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 600) }));

    if (sanitized.length === 0) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    const latestUser = [...sanitized].reverse().find((m) => m.role === "user");
    if (!latestUser) {
      return NextResponse.json(
        { error: "No user message found." },
        { status: 400 }
      );
    }

    // Prefer real LLM when configured via environment variables
    const geminiResult = await tryGemini(sanitized);
    if (geminiResult) return NextResponse.json(geminiResult);

    const openaiResult = await tryOpenAI(sanitized);
    if (openaiResult) return NextResponse.json(openaiResult);

    // Zero-config intelligent culinary concierge grounded in live MENU_ITEMS
    return NextResponse.json(generateLocalReply(latestUser.content));
  } catch {
    return NextResponse.json(
      { error: "your Shafe could not respond right now. Please try again." },
      { status: 500 }
    );
  }
}
