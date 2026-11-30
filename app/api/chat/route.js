import { isDemoEnabled } from "@/lib/demo-mode";

function demoReply(question) {
  if (/فيديو|تحليل|video|analysis/iu.test(question)) {
    return "افتحي Practical Test وجربي خطوات الوجه والحزام، الاصطفاف، وتحليل الطريق. بوضع العرض العلامات أمثلة جاهزة والفيديو ما بينرفع.";
  }
  if (/حجز|موعد|مواعيد|book|appointment/iu.test(question)) {
    return "من صفحة Test Dates بتقدري تختاري موعد نظري أو عملي تجريبي وتلغيه من نفس الصفحة.";
  }
  if (/نظري|تدريب|theory|training/iu.test(question)) {
    return "افتحي Theory Training لأسئلة التدريب، وMy Scores لعرض النتائج التجريبية.";
  }
  return "أهلًا! بتقدري تسأليني عن المواعيد، الاختبار النظري، أو خطوات تحليل الفيديو في الموقع.";
}

export async function POST(request) {
  const apiKey = process.env.GROQ_API_KEY;
  const payload = await request.json().catch(() => null);
  const messages = payload?.messages;
  if (!Array.isArray(messages) || !messages.length || !messages.every(
    (message) => ["user", "assistant"].includes(message?.role) && typeof message.content === "string"
  )) {
    return Response.json({ error: "رسائل المحادثة غير صالحة." }, { status: 400 });
  }
  if (!apiKey) {
    if (isDemoEnabled() && payload.demo === true) {
      const question = messages.findLast((message) => message.role === "user")?.content ?? "";
      return Response.json({ reply: "رد تجريبي · " + demoReply(question) });
    }
    return Response.json({ error: "خدمة المحادثة تحتاج إعداد مفتاح Groq على السيرفر." }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      console.error("Groq chat request failed", response.status);
      return Response.json({ error: "خدمة المحادثة غير متاحة حاليًا." }, { status: 502 });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return Response.json({ error: "خدمة المحادثة ما رجّعت رد." }, { status: 502 });
    }
    return Response.json({ reply });
  } catch {
    return Response.json({ error: "تعذّر الاتصال بخدمة المحادثة." }, { status: 502 });
  }
}
