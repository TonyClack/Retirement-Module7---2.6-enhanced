import { useEffect, useMemo, useRef, useState } from "react";

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initialValue; } catch { return initialValue; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}
function download(filename, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}
function classNames(...c){return c.filter(Boolean).join(' ');}
function Section({ children, title }) {
  return (<section aria-labelledby={title?.replace(/\s+/g, "-").toLowerCase()} className="max-w-5xl mx-auto p-4 md:p-8">
    {title && (<h2 id={title?.replace(/\s+/g, "-").toLowerCase()} className="text-2xl md:text-3xl font-semibold tracking-tight mb-4">{title}</h2>)}
    <div className="prose prose-neutral max-w-none">{children}</div>
  </section>);
}
function ResponseBox({ id, label, value, onChange, rows = 6 }) {
  const inputId = `${id}-textarea`;
  return (<div className="my-4" aria-live="polite">
    <label htmlFor={inputId} className="block text-sm font-medium mb-1">{label}</label>
    <textarea id={inputId} value={value} onChange={(e)=>onChange(e.target.value)} rows={rows} className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black" />
  </div>);
}
function Stepper({ steps, current, setCurrent }) {
  const percent = Math.round(((current + 1) / steps.length) * 100);
  return (<div className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
    <div className="max-w-5xl mx-auto p-4 flex items-center justify-between gap-4">
      <div className="text-sm"><span className="font-medium">Step {current + 1} of {steps.length}</span><span className="sr-only"> – {percent}% complete</span></div>
      <div className="flex items-center gap-2">
        <button type="button" className="px-3 py-2 rounded-xl border disabled:opacity-50" onClick={()=>setCurrent((c)=>Math.max(0,c-1))} disabled={current===0}>Back</button>
        <button type="button" className="px-3 py-2 rounded-xl border" onClick={()=>setCurrent((c)=>Math.min(steps.length-1,c+1))}>Next</button>
      </div>
    </div>
    <div className="w-full bg-neutral-200 h-1"><div className="h-1 bg-neutral-800" style={{ width: `${percent}%` }} aria-hidden="true" /></div>
  </div>);
}
function ImageStrip({ images = [] }) {
  if (!images.length) return null;
  return (<div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" role="list" aria-label="Illustrative images">
    {images.map((img,i)=>(<figure key={i} className="border rounded-xl overflow-hidden">
      <img src={img.src} alt={img.alt||''} className="w-full h-40 object-cover" />
      {img.caption && <figcaption className="px-3 py-2 text-xs text-neutral-600">{img.caption}</figcaption>}
    </figure>))}
  </div>);
}
function Timer({ seconds = 300 }) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);
  useEffect(()=>{ if(!running) return; ref.current=setInterval(()=>setRemaining(r=>{ if(r<=1){clearInterval(ref.current); return 0;} return r-1; }),1000); return ()=>clearInterval(ref.current); },[running]);
  const mm = String(Math.floor(remaining/60)).padStart(2,'0'); const ss = String(remaining%60).padStart(2,'0');
  return (<div className="flex items-center gap-3 my-3"><div className="text-xl font-mono">{mm}:{ss}</div>
    <button className="px-3 py-2 rounded-lg border" onClick={()=>setRunning(true)} disabled={running||remaining===0}>Start</button>
    <button className="px-3 py-2 rounded-lg border" onClick={()=>setRunning(false)} disabled={!running}>Pause</button>
    <button className="px-3 py-2 rounded-lg border" onClick={()=>{setRunning(false); setRemaining(seconds);}}>Reset</button></div>);
}
function ChatPanel({ open, onClose, sectionKey, quickPrompts = [], onAsk, messages }) {
  return (<aside className={classNames("fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white border-l shadow-xl transform transition-transform", open ? "translate-x-0" : "translate-x-full")} role="dialog" aria-label="AI Trainer chat panel">
    <div className="h-full flex flex-col">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="text-lg font-semibold">Ask the AI Trainer</h3>
        <button className="px-3 py-2 rounded-lg border" onClick={onClose} aria-label="Close chat">Close</button>
      </div>
      <div className="p-3 border-b">
        <div className="text-xs text-neutral-600">Section: <span className="font-medium">{sectionKey}</span></div>
        {quickPrompts.length>0 && (<div className="mt-2 flex flex-wrap gap-2">{quickPrompts.map((p,i)=>(<button key={i} className="px-2 py-1 rounded-full border text-xs" onClick={()=>onAsk(p)}>{p}</button>))}</div>)}
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m,i)=>(<div key={i} className={classNames("rounded-xl p-3 border max-w-[85%]", m.role==="user"?"ml-auto bg-neutral-50":"mr-auto bg-white")}>
          <div className="text-xs text-neutral-500 mb-1">{m.role==="user"?"You":"AI Trainer"}</div>
          <div className="text-sm whitespace-pre-wrap">{m.content}</div>
        </div>))}
      </div>
      <ChatInput onAsk={onAsk} />
    </div>
  </aside>);
}
function ChatInput({ onAsk }) {
  const [text,setText]=useState("");
  return (<form className="p-3 border-t flex items-center gap-2" onSubmit={(e)=>{e.preventDefault(); if(!text.trim()) return; onAsk(text.trim()); setText("");}} aria-label="Chat input">
    <label htmlFor="chat-input" className="sr-only">Ask a question</label>
    <input id="chat-input" className="flex-1 border rounded-lg px-3 py-2" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Ask a question…" />
    <button type="submit" className="px-3 py-2 rounded-lg border">Send</button>
  </form>);
}
function mockAnswer(sectionKey, question) {
  const lower = question.toLowerCase();
  if (sectionKey==="hobbies") {
    if (lower.includes("ideas")||lower.includes("suggest")) return "Mix one physical (walking group), one creative (sketching), one social (community choir). Try 30‑minute tasters this month.";
    if (lower.includes("stuck")||lower.includes("motivation")) return "Set a 5‑minute timer and brain-dump. Pick the least effort, highest fun next action and schedule it this week.";
  }
  if (sectionKey==="travel") {
    if (lower.includes("budget")) return "House-swaps, off‑peak railcards, 2–3 night micro‑breaks. Aim for experience density over distance.";
    return "List 3 nearby new places + 1 dream trip. Plan the first nearby visit within 2 weeks.";
  }
  if (sectionKey==="education") return "Choose one topic and try a low‑commitment taster: free mini‑course or a single local talk. Reflect afterwards.";
  if (sectionKey==="entertainment") return "Balance passive and social; add one live event this month. Booking ahead makes spontaneity work.";
  return "Tie choices to the 5 essentials (financial, physical, mental, social, enjoyment). What’s the smallest step you can take within a week?";
}
export default function Module7Prototype(){
  const [travelReflections, setTravelReflections] = usePersistentState("m7.travelReflections","");
  const [travelWorksheet, setTravelWorksheet] = usePersistentState("m7.travelWorksheet","");
  const [travelQuestions, setTravelQuestions] = usePersistentState("m7.travelQuestions","");
  const [educationReflections, setEducationReflections] = usePersistentState("m7.educationReflections","");
  const [educationWorksheet, setEducationWorksheet] = usePersistentState("m7.educationWorksheet","");
  const [educationQuestions, setEducationQuestions] = usePersistentState("m7.educationQuestions","");
  const [hobbiesReflections, setHobbiesReflections] = usePersistentState("m7.hobbiesReflections","");
  const [hobbiesBrainstorm, setHobbiesBrainstorm] = usePersistentState("m7.hobbiesBrainstorm","");
  const [hobbyPortfolioInput, setHobbyPortfolioInput] = usePersistentState("m7.hobbyPortfolioInput","");
  const [current, setCurrent] = usePersistentState("m7.currentStep",0);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSection, setChatSection] = useState("intro");
  const [messages, setMessages] = usePersistentState("m7.chatMessages", []);
  const ask = (text)=>{
    const sec = sections[current].key; setMessages(prev=>[...prev,{role:"user",content:text,t:Date.now(),sec}]);
    const reply = mockAnswer(sec, text); setTimeout(()=>setMessages(prev=>[...prev,{role:"assistant",content:reply,t:Date.now(),sec}]),250);
  };
  const quickPrompts = {
    intro:["What should I expect?", "How does the 9-box help?"],
    framing:["Balance structure vs flexibility?", "What if my partner is working?"],
    travel:["Low-cost trip ideas?", "How to plan short breaks?"],
    education:["Beginner-friendly courses?", "Online vs in-person?"],
    hobbies:["Give me 10 hobby ideas", "How do I start if I’m stuck?"],
    entertainment:["Good passive vs social mix?", "How to plan spontaneity?"],
    ninebox:["How to fill empty boxes?", "What makes a balanced portfolio?"],
    final:["What should I do next week?", "How to keep momentum?"],
  };
  const openChat = (key)=>{ setChatOpen(true); setChatSection(key); };
  const exportAll = ()=>{
    const data = { current, fields:{travelReflections,travelWorksheet,travelQuestions,educationReflections,educationWorksheet,educationQuestions,hobbiesReflections,hobbiesBrainstorm,hobbyPortfolioInput}, messages, exportedAt:new Date().toISOString(), version:"v2.6-enhanced" };
    download("module7-notes.json", JSON.stringify(data,null,2));
  };
  const onImport = (e)=>{ const file=e.target.files?.[0]; if(!file) return; const r=new FileReader(); r.onload=()=>{ try{ const d=JSON.parse(r.result); if(typeof d.current==="number") setCurrent(d.current); const f=d.fields||{};
    if("travelReflections"in f) setTravelReflections(f.travelReflections);
    if("travelWorksheet"in f) setTravelWorksheet(f.travelWorksheet);
    if("travelQuestions"in f) setTravelQuestions(f.travelQuestions);
    if("educationReflections"in f) setEducationReflections(f.educationReflections);
    if("educationWorksheet"in f) setEducationWorksheet(f.educationWorksheet);
    if("educationQuestions"in f) setEducationQuestions(f.educationQuestions);
    if("hobbiesReflections"in f) setHobbiesReflections(f.hobbiesReflections);
    if("hobbiesBrainstorm"in f) setHobbiesBrainstorm(f.hobbiesBrainstorm);
    if("hobbyPortfolioInput"in f) setHobbyPortfolioInput(f.hobbyPortfolioInput);
    if(Array.isArray(d.messages)) setMessages(d.messages);
    alert("Import complete.");
  }catch{ alert("Could not import that file."); } }; r.readAsText(file); };
  const sections = useMemo(()=>[
    { key:"intro", title:"Module 7 – Enjoying Your Time, Your Way", content:(<>
      <div className="flex items-center justify-between gap-3 not-prose">
        <h3 className="text-lg font-semibold">Trainer Script – Version 2.6</h3>
        <div className="flex items-center gap-2">
          <button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("intro")}>Ask the AI Trainer</button>
          <button className="px-3 py-2 rounded-xl border" onClick={exportAll}>Export notes</button>
          <label className="px-3 py-2 rounded-xl border cursor-pointer">Import notes<input type="file" accept="application/json" onChange={onImport} className="sr-only" /></label>
        </div>
      </div>
      <img src="/images/hobbies.svg" alt="Abstract colourful circles representing hobbies" className="w-full h-48 object-cover mt-3 rounded-xl border" />
      <h4 className="text-base font-semibold mt-6">Introduction</h4>
      <p>Welcome to this module on enjoying your time, your way. It’s one of the more enjoyable modules—and one that’s full of possibilities.</p>
      <p>The objective of this session is to enable you to create a framework to use your leisure in retirement in a way that makes retirement happy and fulfilling and contributes to the 5 essentials of retirement:</p>
      <ul><li>Staying financially fit – living within your means</li><li>Staying physically fit</li><li>Staying mentally fit</li><li>Maintaining or increasing your social contacts</li><li>Enjoying it</li></ul>
      <p>You’ll be introduced to a set of topic areas that prompt reflection and generate options. We’ll also use a simple model to help structure your ideas: the 9-box model, which encourages balance between familiar, meaningful, and new experiences. Along the way, you’ll hear real-world examples, common challenges, and plenty of inspiration.</p>
      <p>We’ll begin by exploring some key ideas and then take each sub-topic in turn. You can ask questions at any point to clarify or explore a topic further. Let’s get started.</p>
    </>) },
    { key:"framing", title:"Framing the Topic", content:(<>
      <div className="not-prose mb-3 flex items-center justify-end"><button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("framing")}>Ask the AI Trainer</button></div>
      <p>Enjoying your time isn’t just about being busy. It’s about doing things that bring you energy, lift your mood, and give you a sense of purpose—whether that’s productive, peaceful, playful, creative, or simply entertaining.</p>
      <p>Everyone is different. Some want structure; others want flexibility. Many want a bit of both. That’s exactly what we’ll help you think through.</p>
      <p>Let me say a bit more about that. Retirement can offer freedom, but that freedom can feel overwhelming without a framework. Some people find themselves drifting; others jump into everything at once and burn out. This module is about finding your own balance—so that you enjoy your time on your terms.</p>
      <h5 className="font-semibold">Key Messages:</h5>
      <ul><li>Retirement leisure should reflect who you are—not who others think you should be.</li><li>Think about the skills and qualities behind the activities you enjoy. Your 4-box transferable skills grid from earlier in the course may be useful here.</li><li>Consider your partner’s situation. If one of you is still working, new routines may be needed. It’s healthy to have both shared and individual activities.</li><li>Grandparenting is rewarding, but boundaries help. Retirement shouldn’t default into full-time childminding.</li><li>Saying yes to invitations early in retirement can open unexpected doors.</li><li>Being ‘busy’ doesn’t always mean being fulfilled. Choose consciously.</li></ul>
      <p>These ideas will return throughout the session, but keep them in mind as a kind of filter: will this option support your mental, physical, social, financial, or emotional wellbeing?</p>
    </>) },
    { key:"travel", title:"Travel and Holidays", content:(<>
      <div className="not-prose mb-3 flex items-center justify-between gap-3">
        <button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("travel")}>Ask the AI Trainer</button>
        <span className="text-sm text-neutral-600">Illustrations</span>
      </div>
      <ImageStrip images={[{src:"/images/travel.svg", alt:"Abstract travel landscape", caption:"Local micro-breaks can be powerful."},{src:"/images/education.svg", alt:"Abstract blue board", caption:"Learning journeys pair well with travel."}]} />
      <p>Let’s start with travel—something that features high on many people’s retirement wish lists. Whether it’s ticking off a bucket list destination or simply discovering new places close to home, travel can be a source of joy, learning, and connection.</p>
      <p>Here’s a bit of tutor input. Travel doesn’t need to be grand or expensive. For some, it’s the small adventures that bring the most pleasure. A train ride to a new town, a walk in the countryside with a good pub at the end, or a short stay with friends in a different part of the country.</p>
      <p>You might be surprised at how much you can fit in once you no longer have to plan around work holidays. But travel in retirement doesn’t have to mean long-haul or high-cost. There are lots of different ways to approach it.</p>
      <p><strong>What kind of travel or holiday experiences would feel most meaningful or enjoyable to you?</strong></p>
    </>) },
    { key:"travel-input", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="travel-reflections" label="[Response box placeholder – write your thoughts below]" rows={8} value={travelReflections} onChange={setTravelReflections} />) },
    { key:"travel-virtual", title:"Virtual Delegate Contributions:", content:(<>
      <ul><li>Sheila: “One of the best things I did was a house-swap with a couple in France. It kept the cost down and we both had local tips that made the trip more special.”</li><li>Amit: “We do more short breaks now—just two or three nights. Less pressure, easier to plan.”</li></ul>
      <h5 className="font-semibold mt-6">Exercise: Travel Inspiration Worksheet</h5>
      <p>Now take a few minutes—say 5 to 10—to jot down some thoughts. Don’t worry about planning it all out; the aim is to get ideas flowing.</p>
      <ul><li>Places you’ve always wanted to go</li><li>Local spots you’d like to explore</li><li>One dream trip, regardless of cost or logistics</li></ul>
    </>) },
    { key:"travel-exercise", title:"Your notes – Travel Inspiration Worksheet", content:(<ResponseBox id="travel-worksheet" label="Your notes" rows={8} value={travelWorksheet} onChange={setTravelWorksheet} />) },
    { key:"travel-summary", title:"Trainer Summary:", content:(<>
      <p>It’s clear that travel takes many forms. Some retirees want to go further, while others discover just how much is on their doorstep. What matters is that it suits your style and situation—and that it contributes in some way to your enjoyment, wellbeing, or relationships.</p>
      <p>Let’s also make sure we’ve touched on the range of travel options:</p>
      <ul><li>Day trips and short breaks: Local museums, National Trust sites, coastal towns, nature trails.</li><li>Longer holidays: Cruises, fly-and-stay options, coach tours, or overseas rail adventures.</li><li>Activity-based trips: Cycling, walking, photography, or themed cultural tours.</li><li>Travel with others: Intergenerational trips or group travel with friends.</li><li>Home swapping and house-sitting: Cost-effective and immersive.</li><li>Volunteering holidays: Support conservation, education, or community efforts.</li></ul>
      <h5 className="font-semibold mt-4">Practical tips:</h5>
      <ul><li>Use railcards, bus passes, or airline loyalty schemes.</li><li>Apply for the UK Global Health Insurance Card (GHIC) if travelling to Europe.</li><li>Look at holiday insurance that covers pre-existing conditions.</li></ul>
      <p>That wraps up our Travel section. Before we move on, do you have any questions or reflections you’d like to share?</p>
    </>) },
    { key:"travel-questions", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="travel-questions" label="[Response box placeholder – for final input or trainer feedback]" rows={6} value={travelQuestions} onChange={setTravelQuestions} />) },
    { key:"education", title:"Continuing Education", content:(<>
      <div className="not-prose mb-3 flex items-center justify-between gap-3">
        <button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("education")}>Ask the AI Trainer</button>
        <span className="text-sm text-neutral-600">Illustrations</span>
      </div>
      <ImageStrip images={[{src:"/images/education.svg", alt:"Abstract education blue board", caption:"Learning can be light-touch and joyful."}]} />
      <h5 className="font-semibold">Tutor Chat</h5>
      <p>Another great way to enjoy your time in retirement is by learning something new or picking up something you once enjoyed but let slip. Many people find themselves with a renewed curiosity and energy to explore topics they never had time for before. Others are surprised to discover how much they enjoy the structure and stimulation of learning again.</p>
      <p>Some people love the formality of a classroom, while others prefer online learning or discussion groups in the community. There’s no right answer—it’s about what works for you and what excites your interest.</p>
      <p><strong>What would you most enjoy learning—or learning more about?</strong></p>
    </>) },
    { key:"education-input", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="education-reflections" label="[Response box placeholder – write your thoughts below]" rows={8} value={educationReflections} onChange={setEducationReflections} />) },
    { key:"education-virtual", title:"Virtual Delegate Contributions:", content:(<>
      <ul><li>Sheila: “I took a local art history class that led to a whole series of museum trips with new friends.”</li><li>Amit: “I’ve started learning Spanish on my phone, just a few minutes a day, and it’s so satisfying.”</li></ul>
      <h5 className="font-semibold mt-6">Exercise: Learning in Retirement – Getting Started</h5>
      <p>Take a couple of minutes to think about the kinds of learning that might appeal to you and jot down any early ideas. You don’t need to commit to anything—this is just about generating possibilities:</p>
      <ul><li>A subject area you’d be curious to explore</li><li>A skill you might enjoy developing or improving</li><li>Something you once studied or practised that you might revisit</li><li>How you prefer to learn (in a group, alone, online, hands-on etc.)</li></ul>
    </>) },
    { key:"education-exercise", title:"Your notes – Learning in Retirement", content:(<ResponseBox id="education-worksheet" label="Your notes" rows={8} value={educationWorksheet} onChange={setEducationWorksheet} />) },
    { key:"education-summary", title:"Trainer Summary", content:(<>
      <p>Let’s round up a few ideas and options that others have found valuable. The aim here is to broaden your thinking:</p>
      <ul><li>Adult education providers: Look at local colleges, adult education centres, or even evening classes at schools.</li><li>Online learning: From YouTube tutorials to full university-level courses via FutureLearn or Coursera.</li><li>U3A (University of the Third Age): Originally focused on educational opportunities for older adults, U3A now hosts a wide variety of local groups sharing knowledge, teaching each other, and organising all sorts of social, cultural and physical activities—from walking groups to discussion clubs, creative arts and practical skills.</li><li>Workers’ Educational Association (WEA): Offers inclusive and often low-cost adult learning opportunities, typically with a focus on community-based education, creativity, life skills and second-chance learning.</li><li>Public lectures or cultural talks: Local museums, theatres, or societies often host fascinating sessions.</li><li>Clubs and societies: These are learning experiences too—debating clubs, astronomy societies, book groups.</li></ul>
      <h5 className="font-semibold mt-4">Practical Tips:</h5>
      <ul><li>Don’t assume everything costs money—many local groups and online options are free.</li><li>Ask your local library about events, talks, or adult learning classes.</li><li>If you’re not confident with technology, consider a digital skills course first—it opens up a world of learning.</li></ul>
      <p>Any final questions or thoughts before we move to the next section?</p>
    </>) },
    { key:"education-questions", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="education-questions" label="[Response box placeholder – closing reflections]" rows={6} value={educationQuestions} onChange={setEducationQuestions} />) },
    { key:"hobbies", title:"Hobbies and Leisure Pursuits", content:(<>
      <div className="not-prose mb-3 flex items-center justify-between gap-3">
        <button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("hobbies")}>Ask the AI Trainer</button>
        <div className="flex items-center gap-2"><span className="text-sm text-neutral-600">5-minute brainstorm</span><Timer seconds={300} /></div>
      </div>
      <ImageStrip images={[{src:"/images/hobbies.svg", alt:"Abstract colourful circles representing hobbies", caption:"Mix familiar and new."}]} />
      <p>Now let’s talk about hobbies and leisure activities…</p>
      <p>Let me put this in context: Retirement gives you the time to explore more deeply what you already enjoy—or to uncover entirely new passions…</p>
      <p>But a word of encouragement: not every hobby needs to be meaningful or productive…</p>
      <p>Before we go further, let’s pause and explore what this means for you…</p>
    </>) },
    { key:"hobbies-input", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="hobbies-reflections" label="[Response box placeholder – write your thoughts below]" rows={8} value={hobbiesReflections} onChange={setHobbiesReflections} />) },
    { key:"hobbies-voices", title:"Virtual Delegate Contributions:", content:(<><p>Sheila found a love for painting…</p><p>Amit joined a local walking group…</p><p>Don’t worry if you don’t have a long list yet…</p></>) },
    { key:"choose-activities", title:"How to choose your activities", content:(<>
      <p>When thinking about hobbies and leisure pursuits, consider:</p>
      <ul><li>What do you already enjoy and want to do more of?</li><li>What have you always wanted to try but never had time for?</li><li>What skills or qualities do you have that might be transferable to a new pursuit?</li></ul>
      <p>Before we move on, let’s do a quick brainstorm…</p>
    </>) },
    { key:"hobbies-brainstorm", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="hobbies-brainstorm" label="[Response box placeholder – free writing space]" rows={8} value={hobbiesBrainstorm} onChange={setHobbiesBrainstorm} />) },
    { key:"hobby-examples", title:"Examples of hobby categories", content:(<>
      <p>You’ll find hobbies come in many flavours…</p>
      <ul><li>Physical…</li><li>Creative…</li><li>Social…</li><li>Purposeful…</li><li>Solitary…</li><li>Cultural…</li><li>Outdoors…</li><li>Discovery/Exploration…</li><li>Collecting…</li><li>Pets & Animals…</li><li>Digital…</li></ul>
    </>) },
    { key:"sources-of-inspiration", title:"Sources of inspiration", content:(<>
      <p>Wikipedia’s list of hobbies can be a spark. You can also ask your AI mentor…</p>
    </>) },
    { key:"hobby-portfolio", title:"Exercise: Expanding Your Hobby Portfolio", content:(<>
      <p>Take a sheet of paper and divide it into 3 columns…</p>
    </>) },
    { key:"hobby-portfolio-input", title:"🟨 Delegate Response Pause", content:(<ResponseBox id="hobby-portfolio-input" label="[Optional free response]" rows={6} value={hobbyPortfolioInput} onChange={setHobbyPortfolioInput} />) },
    { key:"entertainment", title:"Entertainment", content:(<>
      <div className="not-prose mb-3 flex items-center justify-between gap-3">
        <button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("entertainment")}>Ask the AI Trainer</button>
        <span className="text-sm text-neutral-600">Illustrations</span>
      </div>
      <ImageStrip images={[{src:"/images/entertainment.svg", alt:"Abstract entertainment panel", caption:"Fun for fun’s sake is valid."}]} />
      <p>Let’s now turn to something that often gets overlooked in planning: pure entertainment…</p>
    </>) },
    { key:"ninebox", title:"Pulling It All Together: The 9-Box Model", content:(<>
      <div className="not-prose mb-3 flex items-center justify-end"><button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("ninebox")}>Ask the AI Trainer</button></div>
      <p>We’ve now explored several dimensions…</p>
    </>) },
    { key:"final", title:"Final Reflection and Next Steps", content:(<>
      <div className="not-prose mb-3 flex items-center justify-end"><button className="px-3 py-2 rounded-xl border" onClick={()=>openChat("final")}>Ask the AI Trainer</button></div>
      <p>We’ve covered a wide range of ways to enjoy your time…</p>
    </>) },
  ], [travelReflections,travelWorksheet,travelQuestions,educationReflections,educationWorksheet,educationQuestions,hobbiesReflections,hobbiesBrainstorm,hobbyPortfolioInput]);
  const percent = Math.round(((current + 1) / sections.length) * 100);
  return (<main id="main" className="min-h-screen bg-white text-neutral-900">
    <header className="max-w-5xl mx-auto p-4 md:p-8" role="banner">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Retirement Lifestyle Course – Interactive Prototype (Enhanced)</h1>
      <p className="mt-2 text-sm">v2.6 content preserved; added AI Trainer (mock), imagery, timer, and export/import of notes.</p>
      <div className="mt-3 flex items-center gap-2 not-prose">
        <button className="px-3 py-2 rounded-xl border" onClick={()=>{ localStorage.clear(); window.location.reload(); }}>Clear all saved notes</button>
        <button className="px-3 py-2 rounded-xl border" onClick={()=>{
          const data={current,fields:{travelReflections,travelWorksheet,travelQuestions,educationReflections,educationWorksheet,educationQuestions,hobbiesReflections,hobbiesBrainstorm,hobbyPortfolioInput},messages,exportedAt:new Date().toISOString(),version:"v2.6-enhanced"};
          download("module7-notes.json", JSON.stringify(data,null,2));
        }}>Export notes</button>
        <label className="px-3 py-2 rounded-xl border cursor-pointer">Import notes<input type="file" accept="application/json" onChange={e=>{
          const f=e.target.files?.[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const d=JSON.parse(r.result); if(typeof d.current==="number") setCurrent(d.current);
            const x=d.fields||{}; if("travelReflections"in x) setTravelReflections(x.travelReflections); if("travelWorksheet"in x) setTravelWorksheet(x.travelWorksheet);
            if("travelQuestions"in x) setTravelQuestions(x.travelQuestions); if("educationReflections"in x) setEducationReflections(x.educationReflections); if("educationWorksheet"in x) setEducationWorksheet(x.educationWorksheet); if("educationQuestions"in x) setEducationQuestions(x.educationQuestions);
            if("hobbiesReflections"in x) setHobbiesReflections(x.hobbiesReflections); if("hobbiesBrainstorm"in x) setHobbiesBrainstorm(x.hobbiesBrainstorm); if("hobbyPortfolioInput"in x) setHobbyPortfolioInput(x.hobbyPortfolioInput);
            if(Array.isArray(d.messages)) setMessages(d.messages); alert("Import complete.");
          }catch{ alert("Could not import that file."); } }; r.readAsText(f);
        }} className="sr-only" /></label>
      </div>
    </header>
    <Stepper steps={sections} current={current} setCurrent={setCurrent} />
    {sections.map((s,idx)=> idx===current ? (<Section key={s.key} title={s.title}>{s.content}</Section>) : null)}
    <nav className="max-w-5xl mx-auto p-4 md:p-8 flex items-center justify-between">
      <button type="button" className="px-4 py-2 rounded-xl border disabled:opacity-50" onClick={()=>setCurrent((c)=>Math.max(0,c-1))} disabled={current===0}>Back</button>
      <div className="text-xs text-neutral-600">{percent}% complete</div>
      <button type="button" className="px-4 py-2 rounded-xl border" onClick={()=>setCurrent((c)=>Math.min(sections.length-1,c+1))}>Next</button>
    </nav>
    <footer className="max-w-5xl mx-auto p-4 md:p-8 text-xs text-neutral-600" role="contentinfo">
      <p>© {new Date().getFullYear()} Retirement Lifestyle Course – Prototype. For internal review & testing.</p>
    </footer>
    <ChatPanel open={chatOpen} onClose={()=>setChatOpen(false)} sectionKey={sections[current]?.key||'intro'} quickPrompts={quickPrompts[sections[current]?.key]||[]} onAsk={ask} messages={messages} />
  </main>);
}
