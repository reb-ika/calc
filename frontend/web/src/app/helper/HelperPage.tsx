import { analyzeMessage } from '@safe-path/nlp';
import type { Language } from '@safe-path/shared';
import { useEffect, useState } from 'react';
import {
  detectTimezoneLocation,
  ETHIOPIA_SUPPORT_RESOURCES,
  findNearestSupportResource,
  nearestEthiopianCityName,
  type GeoCoords,
} from '../data/ethiopiaSupport.js';

export type TimingStatus = 'within72' | 'past72' | null;

type ChatAction = 'care' | 'support' | 'more' | 'confirm_report' | 'decline_report';

type StructuredReport = {
  date: string;
  timing: string;
  location: string;
  concernSummary: string;
  supportNeeded: string;
  recommendedContacts: Array<{ id: string; name: string; phone?: string; city: string }>;
  plainText: string;
};

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  actions?: ChatAction[];
  report?: StructuredReport;
};

const STARTER_CHIPS = {
  en: [
    'Selam, I need someone to talk to',
    'I feel unsafe at home',
    'Need medical care (72h)',
    'Prepare a report',
  ],
  am: ['ሰላም፣ ማውራት እፈልጋለሁ', 'ቤት ውስጥ ደህንነት አይሰማኝም', 'የ72 ሰዓት ህክምና እፈልጋለሁ', 'ሪፖርት አዘጋጅልኝ'],
};

const ETHIOPIAN_PLACES = [
  'addis ababa',
  'addis',
  'bole',
  'piassa',
  'adama',
  'hawassa',
  'bahir dar',
  'mekelle',
  'dire dawa',
  'gondar',
  'jimma',
  'durame',
  'oromia',
  'amhara',
  'sidama',
  'tigray',
  'አዲስ አበባ',
  'አዳማ',
  'ሀዋሳ',
  'ባህር ዳር',
  'መቐለ',
];

function detectPlaceInText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const place of ETHIOPIAN_PLACES) {
    if (lower.includes(place)) {
      return place
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }
  }
  return null;
}

function buildStructuredReport(
  userHistory: string[],
  language: Language,
  timingStatus: TimingStatus,
  detectedLocation: string,
  coords: GeoCoords | null,
): StructuredReport {
  const combined = userHistory.join(' | ');
  const analysis = analyzeMessage(combined || 'Support request', { languageHint: language });
  const textPlace = detectPlaceInText(combined);
  const finalLocation = textPlace ? `${textPlace}, Ethiopia` : detectedLocation;

  const timing =
    timingStatus === 'within72'
      ? 'Within 72 hours (urgent medical window)'
      : timingStatus === 'past72'
        ? 'More than 72 hours ago'
        : 'Timing not specified';

  const needs: string[] = [];
  if (
    timingStatus === 'within72' ||
    analysis.category === 'sexual' ||
    /medical|clinic|hospital|hurt|pain/.test(combined.toLowerCase())
  ) {
    needs.push('Confidential Medical Care (One-Stop Center)');
  }
  if (
    /home|unsafe|leave|stay|shelter|run|hit|threat/.test(combined.toLowerCase()) ||
    analysis.danger
  ) {
    needs.push('Safe House / Emergency Shelter (AWSAD / OPRIFS)');
  }
  if (/legal|police|court|rights|divorce|marry|forced/.test(combined.toLowerCase())) {
    needs.push('Free Legal Aid (EWLA 7711)');
  }
  if (needs.length === 0) {
    needs.push('Confidential Counseling, Medical Check, and Safe Referral');
  }

  const nearestCenter = findNearestSupportResource({
    coords: textPlace ? null : coords,
    locationText: finalLocation,
  });
  const nearestCallable = findNearestSupportResource({
    coords: textPlace ? null : coords,
    locationText: finalLocation,
    requirePhone: true,
  });
  const matchedPlaces = Array.from(
    new Map(
      [
        nearestCenter.resource,
        nearestCallable.resource,
        ...ETHIOPIA_SUPPORT_RESOURCES.filter(
          (item) =>
            item.id === 'ewla-7711' || item.id === 'awsad-shelter' || item.id === 'oprifs-girls',
        ),
      ].map((r) => [r.id, r]),
    ).values(),
  ).slice(0, 4);

  const recommendedContacts = matchedPlaces.map((m) => ({
    id: m.id,
    name: m.name,
    city: m.city,
    ...(m.phone ? { phone: m.phone } : {}),
  }));

  const date = new Date().toISOString().slice(0, 10);
  const concernSummary = analysis.redactedText || 'Requesting confidential support and guidance.';

  const plainText = [
    'CONFIDENTIAL SUPPORT REQUEST (ETHIOPIA)',
    `Date: ${date}`,
    `Timing: ${timing}`,
    `Detected Location: ${finalLocation}`,
    `Summary: ${concernSummary}`,
    `Support Requested: ${needs.join(', ')}`,
    'Recommended Local Centers:',
    ...recommendedContacts.map((c) => `- ${c.name}${c.phone ? ` (${c.phone})` : ''} — ${c.city}`),
  ].join('\n');

  return {
    date,
    timing,
    location: finalLocation,
    concernSummary,
    supportNeeded: needs.join(', '),
    recommendedContacts,
    plainText,
  };
}

export function HelperPage({
  language,
  timingStatus,
  onTalkToPerson,
  onOpenCare,
  onOpenMore,
  onPreparePassport,
}: {
  language: Language;
  timingStatus: TimingStatus;
  onTalkToPerson: () => void;
  onOpenCare: () => void;
  onOpenMore: () => void;
  onPreparePassport?: (summaryText: string, serviceId?: string) => void;
}) {
  const isAm = language === 'am';
  const [input, setInput] = useState('');
  const [userHistory, setUserHistory] = useState<string[]>([]);
  const [reportOffered, setReportOffered] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [detectedCoords, setDetectedCoords] = useState<GeoCoords | null>(null);
  const [detectedLocation, setDetectedLocation] = useState<string>(detectTimezoneLocation);

  // Silently detect approximate location without asking the user in chat
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setDetectedCoords(coords);
        setDetectedLocation(
          `${nearestEthiopianCityName(coords)}, Ethiopia (${coords.lat.toFixed(2)}, ${coords.lon.toFixed(2)})`,
        );
      },
      () => {
        // Keep timezone / default Ethiopia location silently
      },
      { timeout: 4000, maximumAge: 600000 },
    );
  }, []);

  const nearestOneStop = findNearestSupportResource({
    coords: detectedCoords,
    locationText: detectedLocation,
    category: 'one_stop_center',
  });
  const nearestCallable = findNearestSupportResource({
    coords: detectedCoords,
    locationText: detectedLocation,
    requirePhone: true,
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: isAm
        ? 'ሰላም እህቴ፣ እዚህ ከእርስዎ ጋር ነኝ። በራስዎ ቃል እና ፍጥነት ማውራት ይችላሉ — ሁሉም ነገር በዚህ ስልክ ላይ በሚስጥር ይቆያል።'
        : 'Selam sister, I am right here with you. You can talk with me normally at your own pace—everything stays private on this device.',
    },
  ]);

  useEffect(() => {
    const nearestLabel = `${nearestOneStop.resource.name} (${nearestOneStop.cityLabel})`;
    if (timingStatus === 'within72') {
      setMessages((prev) => {
        if (prev.some((m) => m.id === 'timing-72h')) return prev;
        return [
          ...prev,
          {
            id: 'timing-72h',
            role: 'assistant',
            text: isAm
              ? `በ72 ሰዓት ውስጥ ስለሆነ በአቅራቢያዎ ባለው የአንድ መስኮት ማዕከል (${nearestOneStop.resource.nameAm}) ወይም በሌሎች የኢትዮጵያ ማዕከላት ነፃ እና ሚስጥራዊ ህክምና ማግኘት ይችላሉ። መጀመሪያ እዚህ እንነጋገር ወይስ የ72 ሰዓት መመሪያውን እንክፈት?`
              : `Since it has been within 72 hours, free confidential care is available at your nearest center — ${nearestLabel} — as well as One-Stop Centers across Ethiopia. Would you like to talk here first or check the 72h care guide?`,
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
              ? 'ከ72 ሰዓት በላይ ቢያልፍም በ7711 (EWLA)፣ በአውሳድ (AWSAD) እና በአንድ መስኮት ማዕከላት ሙሉ እርዳታ አሁንም ይገኛል። ስለ ምን መነጋገር ይፈልጋሉ?'
              : 'Even after 72 hours, full support is still available through EWLA (7711), AWSAD safe houses, OPRIFS, and One-Stop Centers across Ethiopia. What is on your mind today?',
            actions: ['support'],
          },
        ];
      });
    }
  }, [
    isAm,
    nearestOneStop.cityLabel,
    nearestOneStop.resource.name,
    nearestOneStop.resource.nameAm,
    timingStatus,
  ]);

  const appendReportCard = (history: string[], replyAm: boolean) => {
    const report = buildStructuredReport(
      history,
      language,
      timingStatus,
      detectedLocation,
      detectedCoords,
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `a-report-${Date.now()}`,
        role: 'assistant',
        text: replyAm
          ? 'የተዘጋጀውን ሚስጥራዊ ሪፖርት ከታች አዘጋጅቼልዎታለሁ። ኮፒ በማድረግ ወደ EWLA (7711)፣ AWSAD ወይም አንድ መስኮት ማዕከል መላክ ወይም ማሳየት ይችላሉ።'
          : 'I have prepared a structured, confidential report below with your detected location included. You can copy or download it to share with EWLA (7711), AWSAD, or a nearby One-Stop Center.',
        report,
        actions: ['support'],
      },
    ]);
  };

  const handleConfirmReport = () => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: isAm ? 'አዎ፣ ሪፖርት አዘጋጅልኝ' : 'Yes, please prepare a report',
    };
    setMessages((prev) => [...prev, userMsg]);
    appendReportCard(userHistory, isAm);
  };

  const handleDeclineReport = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        text: isAm ? 'አሁን አይደለም፣ መነጋገር እንቀጥል' : 'Not right now, let us keep talking',
      },
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: isAm
          ? 'እሺ፣ ምንም ችግር የለም። በፈለጉት ሰዓት ብቻ መነጋገር እንችላለን። አሁን በጣም የሚያስጨንቅዎት ነገር ምንድን ነው?'
          : 'Of course, there is zero pressure. Take all the time you need—I am here to listen. What would help you feel a little steadier right now?',
      },
    ]);
  };

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const nextHistory = [...userHistory, trimmed];
    setUserHistory(nextHistory);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const analysis = analyzeMessage(trimmed, { languageHint: language });
    const lower = trimmed.toLowerCase();
    const replyAm = isAm || analysis.script === 'geez';

    if (
      /report|document|prepare|message to send|ሪፖርት/.test(lower) ||
      (reportOffered && /^(yes|yeah|yep|ok|okay|sure|please|አዎ|እሺ)\b/i.test(lower))
    ) {
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      appendReportCard(nextHistory, replyAm);
      return;
    }

    if (reportOffered && /^(no|not now|later|skip|አይ)\b/i.test(lower)) {
      setInput('');
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: replyAm
            ? 'እሺ፣ ምንም ችግር የለም። ዝግጁ ሲሆኑ ብቻ ይንገሩኝ። አሁን ስለ ሁኔታው በነፃነት መናገር ይችላሉ።'
            : 'That is completely okay. Whenever you are ready, just tell me. We can simply keep talking here.',
        },
      ]);
      return;
    }

    let replyText = '';
    const actions: ChatAction[] = [];

    if (/^(hi|hello|hey|selam|salam|good morning|good evening|ሰላም|ታዲያስ)[!.\s]*$/i.test(trimmed)) {
      replyText = replyAm
        ? 'ሰላም እህቴ! እንዴት ነሽ? ዛሬ ምን እየሆነ ነው — የሚሰማሽን በነፃነት ልትነግሪኝ ትችያለሽ።'
        : 'Selam! How are you holding up right now? You can tell me whatever is happening—whether you need someone to listen, a safe place in Ethiopia, or medical advice.';
    } else if (
      analysis.danger ||
      /unsafe|hurt|hit|beat|kill|threat|danger|scared|afraid|አደጋ|መታኝ|ፈራሁ/.test(lower)
    ) {
      replyText = replyAm
        ? `ይህን ስሰማ በጣም አዝናለሁ። ደህንነትሽ ከሁሉም በላይ ነው። አሁን አደጋ ላይ ከሆንሽ ወደ ታማኝ ሰው፣ በአቅራቢያዎ ወዳለው ${nearestOneStop.resource.nameAm}፣ ወደ ${nearestCallable.resource.nameAm} (${nearestCallable.resource.phone ?? '7711'}) ወይም EWLA 7711 መደወል ትችያለሽ። ይህን ሁኔታ ለድጋፍ ማዕከል ሪፖርት እንዳዘጋጅልሽ ትፈልጊያለሽ?`
        : `I am really sorry you are going through that, and your safety matters most. Your nearest support center is ${nearestOneStop.resource.name} (${nearestOneStop.cityLabel}), and you can also call ${nearestCallable.resource.name} at ${nearestCallable.resource.phone ?? '7711'} or EWLA toll-free 7711. Would you like to report this—I can prepare a structured message for you right now?`;
      actions.push('confirm_report', 'decline_report', 'support');
      setReportOffered(true);
    } else if (
      analysis.category === 'sexual' ||
      /72|care|medical|doctor|clinic|hospital|pill|pregnant|bleed|ህክምና|ሆስፒታል/.test(lower)
    ) {
      replyText = replyAm
        ? `በኢትዮጵያ ውስጥ በአቅራቢያዎ ባለው ${nearestOneStop.resource.nameAm} እና በሌሎች የአንድ መስኮት ማዕከላት (ጋንዲ፣ ምኒልክ II፣ አዳማ፣ ሀዋሳ፣ ባህር ዳር) እንዲሁም FGAE (+251 11 467 2300) ነፃና ሚስጥራዊ ህክምና ይገኛል። ወደ እነሱ ለመላክ ሪፖርት እንዳዘጋጅልሽ ትፈልጊያለሽ?`
        : `Free, confidential medical care (including 72h PEP & emergency care) is available at your nearest One-Stop Center (${nearestOneStop.resource.name}, ${nearestOneStop.cityLabel}) and FGAE clinics (+251 11 467 2300). Would you like me to prepare a structured report or message you can take or send there?`;
      actions.push('confirm_report', 'care', 'support');
      setReportOffered(true);
    } else if (
      analysis.category === 'tech_facilitated' ||
      /phone|track|spy|password|account|telegram|facebook|tiktok|ስልክ|ፓስወርድ/.test(lower)
    ) {
      replyText = replyAm
        ? 'ስልክሽ ወይም ማኅበራዊ ሚዲያሽ ክትትል ላይ ከሆነ በተቻለ መጠን የይለፍ ቃል መቀየር እና የአካባቢ መጋራትን ማጥፋት ይረዳል። እርዳታ ለማግኘት ወደ EWLA 7711 ሪፖርት እንዳዘጋጅልሽ ትፈልጊያለሽ?'
        : 'If someone is monitoring your phone or social accounts, tightening privacy and passwords helps. EWLA (7711) and Setaweet also support women facing online or phone harassment in Ethiopia. Would you like to prepare a short report about what is happening?';
      actions.push('confirm_report', 'more', 'support');
      setReportOffered(true);
    } else if (nextHistory.length >= 2) {
      replyText = replyAm
        ? 'ስላካፈልሽኝ አመሰግናለሁ። ብቻሽን አይደለሽም — በ7711 (EWLA)፣ AWSAD ወይም OPRIFS የሴቶች እና ልጃገረዶች ድጋፍ ማግኘት ትችያለሽ። አሁን ሪፖርት ወይም የሚላክ መልዕክት እንዳዘጋጅልሽ ትፈልጊያለሽ?'
        : 'Thank you for trusting me with this. You do not have to carry it alone—local Ethiopian teams at EWLA (7711), AWSAD, OPRIFS, and hospital One-Stop Centers are there for you. Do you want to report this or have me prepare a structured message to send?';
      actions.push('confirm_report', 'decline_report', 'support');
      setReportOffered(true);
    } else {
      replyText = replyAm
        ? 'እየሰማሁሽ ነው እህቴ። በራስሽ ጊዜ የሆነውን ነገር ንገሪኝ — ቀጣይ ምን እንደሚረዳሽ አብረን እንመለከታለን።'
        : 'I hear you, and I am listening carefully. Take your time and tell me a bit more about what happened so we can look at the safest next step together.';
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: replyText,
        actions,
      },
    ]);
    setInput('');
  };

  const copyReport = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const downloadReport = (report: StructuredReport) => {
    const blob = new Blob([report.plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `support-report-${report.date}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const chips = isAm ? STARTER_CHIPS.am : STARTER_CHIPS.en;

  return (
    <section className="sp-chat-grid" aria-label="Help chat">
      <aside className="sp-chat-aside">
        <span className="sp-chat-privacy">
          {isAm ? 'ሚስጥራዊ · ኢትዮጵያ' : 'PRIVATE · ETHIOPIA LOCAL'}
        </span>

        <div className="sp-aside-hero">
          <h2>
            {timingStatus === 'within72'
              ? isAm
                ? 'በ72 ሰዓት ውስጥ'
                : 'Within 72 hours'
              : isAm
                ? 'እንክብካቤ እና ድጋፍ'
                : 'Care & Guidance'}
          </h2>
          <p>
            {isAm
              ? 'በኢትዮጵያ የአንድ መስኮት ማዕከላት ነፃ ህክምና ይገኛል።'
              : 'Free medical care is available at Ethiopia One-Stop Centers.'}
          </p>
          <button type="button" className="sp-aside-hero-btn" onClick={onOpenCare}>
            {isAm ? 'የ72 ሰዓት እንክብካቤ' : 'Open 72h Care'}
          </button>
        </div>

        <div className="sp-aside-card" aria-label="Nearest support center">
          <div className="sp-aside-nearest-row">
            <p className="sp-aside-eyebrow">
              {isAm
                ? `በአቅራቢያዎ ያለ ማዕከል · ${nearestOneStop.cityLabel}`
                : `NEAREST TO YOU · ${nearestOneStop.cityLabel.toUpperCase()}`}
            </p>
            <span className="sp-nearest-pill">{isAm ? 'በጣም ቅርብ' : 'Nearest'}</span>
          </div>
          <h3 className="sp-aside-center-name">
            {isAm ? nearestOneStop.resource.nameAm : nearestOneStop.resource.name}
          </h3>
          <p className="sp-aside-desc">
            {nearestOneStop.distanceKm !== null
              ? isAm
                ? `ከአካባቢዎ (~${nearestOneStop.distanceKm} ኪ.ሜ) በጣም ቅርብ የሆነ ማዕከል።`
                : `Suggested as the nearest One-Stop Center to your location (~${nearestOneStop.distanceKm} km).`
              : isAm
                ? `${nearestOneStop.cityLabel} አካባቢ በጣም ቅርብ የሆነ ማዕከል።`
                : `Suggested as your nearest center in ${nearestOneStop.cityLabel}.`}
          </p>
          {nearestCallable.resource.phone && (
            <>
              {nearestCallable.resource.id !== nearestOneStop.resource.id && (
                <p className="sp-aside-desc">
                  <strong>{isAm ? 'የቅርብ የስልክ መስመር፡' : 'Nearest call line:'}</strong>{' '}
                  {isAm ? nearestCallable.resource.nameAm : nearestCallable.resource.name}
                </p>
              )}
              <a
                className="sp-aside-call"
                href={`tel:${nearestCallable.resource.phone.replace(/\s+/g, '')}`}
              >
                {isAm
                  ? `ይደውሉ ${nearestCallable.resource.phone}`
                  : `Call ${nearestCallable.resource.phone}`}
              </a>
            </>
          )}
        </div>

        <div className="sp-aside-card">
          <p className="sp-aside-eyebrow">{isAm ? 'ሀገር አቀፍ ነፃ መስመር' : 'NATIONAL HELPLINE'}</p>
          <p className="sp-helpline-num">7711</p>
          <p className="sp-aside-desc">
            {isAm
              ? 'ነፃ የሕግ ምክር፣ የስነ-ልቦና ድጋፍ እና ወደ አገልግሎቶች መምራት።'
              : 'Free legal advice, crisis counseling, and referral.'}
          </p>
          <a className="sp-aside-call" href="tel:7711">
            {isAm ? '7711 ይደውሉ' : 'Call 7711'}
          </a>
        </div>
      </aside>

      <div className="sp-chat-card">
        <div>
          <h1>{isAm ? 'የእርዳታ ውይይት' : 'Help Chat'}</h1>

          <div className="sp-chat-log" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`sp-msg ${msg.role === 'user' ? 'sp-msg-user' : 'sp-msg-ai'}`}
              >
                <p>{msg.text}</p>

                {msg.report && (
                  <div className="sp-report-card">
                    <strong>Prepared Confidential Report</strong>
                    <p>
                      <b>Date:</b> {msg.report.date} · <b>Timing:</b> {msg.report.timing}
                    </p>
                    <p>
                      <b>Location:</b> {msg.report.location}
                    </p>
                    <p>
                      <b>Summary:</b> {msg.report.concernSummary}
                    </p>
                    <p>
                      <b>Support Needed:</b> {msg.report.supportNeeded}
                    </p>
                    <p>
                      <b>Send / Contact in Ethiopia:</b>
                    </p>
                    <ul className="sp-report-list">
                      {msg.report.recommendedContacts.map((c) => (
                        <li key={c.id}>
                          {c.name} {c.phone ? `— ${c.phone}` : ''} ({c.city}){' '}
                          {onPreparePassport && (
                            <button
                              type="button"
                              className="sp-chip-btn"
                              onClick={() => onPreparePassport(msg.report!.plainText, c.id)}
                            >
                              Send encrypted report &amp; get code →
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    <div className="sp-msg-actions">
                      <button
                        type="button"
                        className="sp-chat-send"
                        onClick={() => void copyReport(msg.id, msg.report!.plainText)}
                      >
                        {copiedId === msg.id ? 'Copied!' : 'Copy report message'}
                      </button>
                      <button type="button" onClick={() => downloadReport(msg.report!)}>
                        Download (.txt)
                      </button>
                      {onPreparePassport && (
                        <button
                          type="button"
                          className="talk-person"
                          onClick={() =>
                            onPreparePassport(
                              msg.report!.plainText,
                              msg.report!.recommendedContacts[0]?.id,
                            )
                          }
                        >
                          Encrypt into Tell-Once Passport
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {msg.actions && msg.actions.length > 0 && (
                  <div className="sp-msg-actions">
                    {msg.actions.includes('confirm_report') && (
                      <button type="button" className="sp-chat-send" onClick={handleConfirmReport}>
                        {isAm ? 'አዎ፣ ሪፖርት አዘጋጅ' : 'Yes, prepare report'}
                      </button>
                    )}
                    {msg.actions.includes('decline_report') && (
                      <button type="button" onClick={handleDeclineReport}>
                        {isAm ? 'በኋላ' : 'Keep talking'}
                      </button>
                    )}
                    {msg.actions.includes('care') && (
                      <button type="button" onClick={onOpenCare}>
                        {isAm ? 'የ72 ሰዓት እንክብካቤ' : 'Open 72h Care'}
                      </button>
                    )}
                    {msg.actions.includes('support') && (
                      <button type="button" className="sp-btn-sage" onClick={onTalkToPerson}>
                        {isAm ? 'የኢትዮጵያ ማዕከላት (7711)' : 'Ethiopia Centers & 7711'}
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
        </div>

        <div className="sp-chat-bottom">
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
                isAm
                  ? 'ሰላም፣ የሆነውን ነገር በራስሽ ቃል ጻፊ…'
                  : 'Talk freely about what is happening, or ask for a report…'
              }
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit" className="sp-chat-send">
              {isAm ? 'ላክ' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
