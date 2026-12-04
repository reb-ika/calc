import { analyzeMessage } from '@safe-path/nlp';
import type { Language } from '@safe-path/shared';
import { useEffect, useState } from 'react';

export type TimingStatus = 'within72' | 'past72' | null;

type ChatAction = 'care' | 'support' | 'more';

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  actions?: ChatAction[];
};

const STARTER_CHIPS = {
  en: ['I feel unsafe', 'Medical care (72h)', 'Phone privacy', 'I just want to talk'],
  am: ['ደህንነት አይሰማኝም', 'የ72 ሰዓት ህክምና', 'የስልክ ደህንነት', 'ማውራት ብቻ እፈልጋለሁ'],
};

function buildAiReply(
  userText: string,
  language: Language,
  timingStatus: TimingStatus,
): { text: string; actions: ChatAction[] } {
  const analysis = analyzeMessage(userText, { languageHint: language });
  const lower = userText.toLowerCase();
  const isAm = language === 'am' || analysis.script === 'geez';

  if (analysis.danger || /unsafe|hurt|hit|kill|threat|danger|አደጋ|ደህንነት/.test(lower)) {
    return {
      text: isAm
        ? 'ደህንነትዎ በፊት ይቀድማል። አሁን አደጋ ላይ ከሆኑ ወደ ተጠበቀ ቦታ ይሂዱ ወይም ከታች ያለውን የእርዳታ መስመር ይመልከቱ። ሁልጊዜ እዚህ ነኝ።'
        : 'Your safety comes first. If you are in immediate danger, please move somewhere safer if you can or tap below to reach a trusted support line. I am right here with you.',
      actions: ['support'],
    };
  }

  if (
    analysis.category === 'sexual' ||
    /72|care|medical|doctor|clinic|pill|hospital|ህክምና|72 ሰዓት/.test(lower)
  ) {
    const withinMsg =
      timingStatus === 'within72'
        ? isAm
          ? 'በ72 ሰዓት ውስጥ ስለሆነ ሚስጥራዊ የህክምና እርዳታ ለማግኘት ትክክለኛው ጊዜ ነው። '
          : 'Because it has been within 72 hours, confidential time-sensitive medical care is available right now. '
        : '';
    return {
      text: isAm
        ? `${withinMsg}የሚያደርጉትን ሁሉ የሚመርጡት እርስዎ ነዎት። የህክምና አማራጮችን በቀላሉ ለማየት ከታች ይንኩ።`
        : `${withinMsg}You are always in control of what steps you take. Tap below to see calm, private medical care options and checklists.`,
      actions: ['care', 'support'],
    };
  }

  if (
    analysis.category === 'tech_facilitated' ||
    /phone|track|spy|password|account|location|ስልክ|ፓስወርድ/.test(lower)
  ) {
    return {
      text: isAm
        ? 'ስልክዎ ወይም መለያዎ ክትትል ላይ እንደሆነ ከተሰማዎት የይለፍ ቃል መቀየር እና የአካባቢ መጋራትን ማጥፋት ይረዳል። በቀጥታ የመብት እና የስልክ ደህንነት መመሪያውን መክፈት ይችላሉ።'
        : 'If you are worried someone is checking your phone or accounts, small private steps like checking location sharing can help. You can view the phone safety guide or talk to someone anytime.',
      actions: ['more', 'support'],
    };
  }

  if (/talk|alone|scared|sad|stress|tired|listen|ማውራት|ብቻዬን|ፈራሁ/.test(lower)) {
    return {
      text: isAm
        ? 'ይህን መሸከም ከባድ ነው፣ ግን ብቻዎን አይደሉም። በራስዎ ፍጥነት ማውራት ይችላሉ — አሁን በጣም የሚያስጨንቅዎት ምንድን ነው?'
        : 'Thank you for sharing that with me. You do not have to carry everything at once, and you do not have to decide anything right now. What feels heaviest for you in this moment?',
      actions: ['support'],
    };
  }

  return {
    text: isAm
      ? 'መልዕክትዎን አንብቤዋለሁ — ሁሉም ነገር በዚህ ስልክ ላይ ብቻ በሚስጥር ይቆያል። በ72 ሰዓት እንክብካቤ፣ በደህንነት እርዳታ፣ ወይም በመነጋገር ልረዳዎት እችላለሁ። ቀጥሎ ምን ይሻልዎታል?'
      : 'I hear you, and everything you write stays private on this device. We can take this one small step at a time—would you like to look at care options, connect with a real person, or keep talking here?',
    actions: timingStatus === 'within72' ? ['care', 'support'] : ['support', 'care'],
  };
}

export function HelperPage({
  language,
  timingStatus,
  onTalkToPerson,
  onOpenCare,
  onOpenMore,
}: {
  language: Language;
  timingStatus: TimingStatus;
  onTalkToPerson: () => void;
  onOpenCare: () => void;
  onOpenMore: () => void;
}) {
  const isAm = language === 'am';
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: isAm
        ? 'እዚህ ከእርስዎ ጋር ነኝ። በራስዎ ቃል የሚሰማዎትን ይጻፉ ወይም ከታች ካሉት አንዱን ይንኩ። ሁሉም ነገር በዚህ መሣሪያ ላይ በሚስጥር ይቆያል።'
        : 'I am here with you. Take your time—write whatever is on your mind below, or tap a topic. Everything stays private on your device.',
    },
  ]);

  useEffect(() => {
    if (timingStatus === 'within72') {
      setMessages((prev) => {
        if (prev.some((m) => m.id === 'timing-72h')) return prev;
        return [
          ...prev,
          {
            id: 'timing-72h',
            role: 'assistant',
            text: isAm
              ? 'በ72 ሰዓት ውስጥ ስለሆነ የህክምና እንክብካቤ አማራጮችን አሁን ማየት ይችላሉ። ከፈለጉ እዚህም ማውራት እንችላለን።'
              : 'Since it has been within 72 hours, confidential medical care options are ready whenever you want to look. We can also just talk here first.',
            actions: ['care', 'support'],
          },
        ];
      });
    } else if (timingStatus === 'past72') {
      setMessages((prev) => {
        if (prev.some((m) => m.id === 'timing-past72')) return prev;
        return [
          ...prev,
          {
            id: 'timing-past72',
            role: 'assistant',
            text: isAm
              ? 'ከ72 ሰዓት በላይ ቢያልፍም የህክምና፣ የምክር እና የደህንነት እርዳታ አሁንም ይገኛል።'
              : 'Even when more than 72 hours have passed, medical support, counseling, and safe options are still here for you.',
            actions: ['support'],
          },
        ];
      });
    }
  }, [isAm, timingStatus]);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const reply = buildAiReply(trimmed, language, timingStatus);
    const aiMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  const chips = isAm ? STARTER_CHIPS.am : STARTER_CHIPS.en;

  return (
    <section className="sp-chat-wrap" aria-label="Help chat">
      <div className="sp-chat-top">
        <h1>{isAm ? 'የእርዳታ ውይይት' : 'Help Chat'}</h1>
        <span className="sp-chat-privacy">
          {isAm ? 'ሚስጥራዊ · በዚህ ስልክ ላይ' : 'Private · On this device'}
        </span>
      </div>

      {timingStatus === 'within72' && (
        <div className="sp-72h-banner" role="status">
          <span>
            {isAm
              ? 'በ72 ሰዓት የህክምና መስኮት ውስጥ ነዎት።'
              : 'Within 72-hour care window — confidential options available.'}
          </span>
          <button type="button" onClick={onOpenCare}>
            {isAm ? 'የ72 ሰዓት እንክብካቤ ክፈት' : 'Open 72h Care'}
          </button>
        </div>
      )}

      <form
        className="sp-chat-composer"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(input);
        }}
      >
        <input
          type="text"
          aria-label={isAm ? 'መልዕክትዎን ይጻፉ' : 'Message AI helper'}
          placeholder={
            isAm ? 'የሚሰማዎትን ይጻፉ ወይም ጥያቄ ይጠይቁ…' : "Write what's on your mind, or ask anything…"
          }
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit" className="sp-chat-send">
          {isAm ? 'ላክ' : 'Send'}
        </button>
      </form>

      <div className="sp-chat-chips" aria-label="Quick topics">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="sp-chip-btn"
            onClick={() => sendMessage(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="sp-chat-log" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`sp-msg ${msg.role === 'user' ? 'sp-msg-user' : 'sp-msg-ai'}`}
          >
            <p>{msg.text}</p>
            {msg.actions && msg.actions.length > 0 && (
              <div className="sp-msg-actions">
                {msg.actions.includes('care') && (
                  <button type="button" onClick={onOpenCare}>
                    {isAm ? 'የ72 ሰዓት እንክብካቤ' : 'Open 72h Care'}
                  </button>
                )}
                {msg.actions.includes('support') && (
                  <button type="button" className="talk-person" onClick={onTalkToPerson}>
                    {isAm ? 'ሰው ያግኙ / እርዳታ' : 'Talk to a person'}
                  </button>
                )}
                {msg.actions.includes('more') && (
                  <button type="button" onClick={onOpenMore}>
                    {isAm ? 'የደህንነት መሳሪያዎች' : 'Safety tools'}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
