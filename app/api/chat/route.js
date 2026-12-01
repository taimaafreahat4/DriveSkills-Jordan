const official = { label: "مديرية الأمن العام الأردنية", url: "https://www.psd.gov.jo/" };
const entries = [
  {
    id: "video", keywords: /فيديو|تحليل|حزام|اصطفاف|parking|video|seatbelt|analysis/iu,
    topic: "Where to upload driving videos and what each model checks",
    reply: "من Driving Analysis اختاري نوع التحليل: وجه السائق والحزام، الاصطفاف، أو الطريق. ارفعي مقطع واضح حجمه أقل من 4 MB. النتيجة تخص المقطع فقط.",
    source: { label: "صفحة تحليل القيادة", demoPath: "/demo/analysis", livePath: "/dashboard/analysis" },
  },
  {
    id: "official", keywords: /رخص|رسوم|وثائق|متطلبات|قانون|مخالفة|license|licence|fees|law|documents/iu,
    topic: "Official Jordanian licence fees, laws, rules and documents",
    reply: "للرسوم والشروط والوثائق الرسمية، راجعي مديرية ترخيص السواقين والمركبات عبر موقع مديرية الأمن العام. اسألي المديرية عن متطلبات معاملتك قبل الحجز.",
    source: official,
  },
  {
    id: "appointments", keywords: /حجز|موعد|مواعيد|book|appointment/iu,
    topic: "Booking or cancelling a practice appointment on the website",
    reply: "من Test Dates بتقدري تشوفي المواعيد وتختاري الموعد النظري أو العملي. في وضع العرض الحجز مؤقت. للمواعيد الرسمية راجعي الجهة المختصة.",
    source: { label: "صفحة المواعيد", demoPath: "/demo/test-dates", livePath: "/dashboard/test-dates" },
  },
  {
    id: "theory", keywords: /نظري|تدريب|theory|training/iu,
    topic: "Theory practice and learning resources",
    reply: "افتحي Theory Training للتدريب، وLearning resources لمراجعة الشواخص والمواد التعليمية قبل الامتحان.",
    source: { label: "صفحة التدريب النظري", demoPath: "/demo/training", livePath: "/dashboard/training" },
  },
  {
    id: "scores", keywords: /علام|نتيج|درج|score|result/iu,
    topic: "Score breakdown in the project",
    reply: "في المشروع، الامتحان العملي من 100 علامة: 4 للوجه والحزام، 5 للاصطفاف، 56 للطريق، و35 للتقييم اليدوي. بتقدري تشوفي النتائج في My Scores.",
    source: { label: "صفحة النتائج", demoPath: "/demo/scores", livePath: "/dashboard/scores" },
  },
];

async function classifyWithGroq(apiKey, question) {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        max_completion_tokens: 12,
        messages: [
          { role: "system", content: "Classify the following question in Arabic or English. Reply with only one category ID, or unknown if none fits. " + entries.map(({ id, topic }) => `${id}: ${topic}`).join("; ") },
          { role: "user", content: question },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const result = await response.json();
    const id = result.choices?.[0]?.message?.content?.trim();
    return entries.find((entry) => entry.id === id) ?? null;
  } catch {
    return null;
  }
}

export async function POST(request) {
  if (Number(request.headers.get("content-length")) > 12000) {
    return Response.json({ error: "الرسالة طويلة. اختصري السؤال وحاولي مرة ثانية." }, { status: 413 });
  }
  const payload = await request.json().catch(() => null);
  const question = typeof payload?.question === "string" ? payload.question.trim() : "";
  if (!question || question.length > 1200) {
    return Response.json({ error: "اكتبي سؤالًا أقصر من 1200 حرف." }, { status: 400 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  const answer = entries.find((entry) => entry.keywords.test(question))
    ?? (apiKey ? await classifyWithGroq(apiKey, question) : null);
  if (!answer) {
    return Response.json({
      reply: "ما عندي جواب موثّق لهالسؤال. اسأليني عن المواعيد، التدريب النظري، العلامات، أو تحليل الفيديو. للمعلومات الرسمية عن الترخيص راجعي مديرية الأمن العام.",
      source: official,
    });
  }

  const { source } = answer;
  const url = source.url ?? (payload.demo === true ? source.demoPath : source.livePath);
  return Response.json({ reply: answer.reply, source: { label: source.label, url } });
}
