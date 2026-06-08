"use client";

import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDot,
  Clock,
  Database,
  Download,
  Flame,
  Globe,
  Headphones,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Phone,
  Rocket,
  Search,
  Send,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Role = "Matt (CEO)" | "Sales Manager" | "Rep";
type Health = "green" | "yellow" | "red";
type Channel = "email" | "call" | "linkedin";

type Client = {
  id: string;
  name: string;
  industry: string;
  stage: string;
  size: string;
  icpSummary: string;
  activeSequences: number;
  repsAssigned: number;
  health: Health;
  metrics: {
    touchesWeek: number;
    touchesWoW: string;
    connectRate: number;
    connectRateWoW: string;
    convertRate: number;
    convertRateWoW: string;
    meetingsBookedWeek: number;
  };
  kb: {
    icp: string;
    usp: string;
    competitors: string[];
    successCriteria: string;
  };
};

type Rep = {
  id: string;
  name: string;
  clients: string[];
  avatarSeed: string;
};

type Prospect = {
  id: string;
  clientId: string;
  assignedRepId: string;
  name: string;
  title: string;
  company: string;
  location: string;
  tenure: string;
  linkedinUrl: string;
  companyUrl: string;
  avatarSeed: string;
  pulledOn: string;
  priorityChip: {
    icon: string;
    label: string;
  };
  signalText: string;
  lastTouch: string;
  nextChannel: Channel;
  score: number;
  brief: {
    whyPulled: string[];
    painPoints: string[];
    talkingPoints: string[];
    objections: { objection: string; response: string }[];
    citations: { label: string; url: string }[];
  };
  drafts: {
    email: { subject: string; body: string };
    linkedin: { connectMessage: string; followUpMessage: string };
    callScript: { opener: string; discovery: string[]; close: string };
  };
};

type SequenceStep = {
  day: string;
  channel: Channel;
  title: string;
  status: "Active" | "Drafted" | "Disabled";
  performance: string;
  template: string;
};

const clients: Client[] = [
  {
    id: "acme-saas",
    name: "Acme SaaS",
    industry: "B2B Dev Tools",
    stage: "Series B",
    size: "200-2000",
    icpSummary: "VP Engineering at post-Series-B B2B SaaS",
    activeSequences: 3,
    repsAssigned: 2,
    health: "green",
    metrics: {
      touchesWeek: 312,
      touchesWoW: "+12%",
      connectRate: 0.47,
      connectRateWoW: "+23%",
      convertRate: 0.218,
      convertRateWoW: "+2%",
      meetingsBookedWeek: 7,
    },
    kb: {
      icp: "VP Engineering or CTO at SaaS companies with 200-2000 employees, post-Series B funding within 18 months, and a technical product motion.",
      usp: "Developer velocity platform that cuts deploy time 60% without sacrificing test coverage.",
      competitors: ["LinearB", "Swarmia", "Sleuth"],
      successCriteria: "8 SQLs per month and $400K ARR contribution by Q4.",
    },
  },
  {
    id: "northstar-ai",
    name: "NorthStar AI",
    industry: "AI Infrastructure",
    stage: "Series A",
    size: "51-200",
    icpSummary: "Head of ML at AI-native startups",
    activeSequences: 2,
    repsAssigned: 2,
    health: "yellow",
    metrics: {
      touchesWeek: 248,
      touchesWoW: "+4%",
      connectRate: 0.31,
      connectRateWoW: "-6%",
      convertRate: 0.18,
      convertRateWoW: "0%",
      meetingsBookedWeek: 4,
    },
    kb: {
      icp: "Head of ML, ML Infrastructure Lead, or technical co-founder at AI-native startups from seed to Series B.",
      usp: "On-prem model deployment with one-click GPU orchestration, priced 40% below cloud-native alternatives.",
      competitors: ["Replicate", "Modal", "RunPod"],
      successCriteria: "6 SQLs per month and $250K ARR contribution by Q4.",
    },
  },
  {
    id: "helix-logistics",
    name: "Helix Logistics",
    industry: "Supply Chain SaaS",
    stage: "Series C",
    size: "200-1000",
    icpSummary: "VP Operations at mid-market manufacturers",
    activeSequences: 4,
    repsAssigned: 2,
    health: "green",
    metrics: {
      touchesWeek: 282,
      touchesWoW: "+8%",
      connectRate: 0.42,
      connectRateWoW: "+5%",
      convertRate: 0.24,
      convertRateWoW: "+4%",
      meetingsBookedWeek: 3,
    },
    kb: {
      icp: "VP Operations or Director of Supply Chain at mid-market manufacturers with $50M-$500M in revenue.",
      usp: "Real-time supplier risk monitoring plus automated PO workflows that reduce order-to-delivery time 22%.",
      competitors: ["E2Open", "Coupa", "Kinaxis"],
      successCriteria: "5 SQLs per month and $600K ARR contribution by Q4.",
    },
  },
];

const reps: Rep[] = [
  { id: "r1", name: "Marcus Reid", clients: ["acme-saas"], avatarSeed: "marcus" },
  { id: "r2", name: "Priya Shah", clients: ["acme-saas"], avatarSeed: "priya" },
  { id: "r3", name: "Jordan Lee", clients: ["northstar-ai"], avatarSeed: "jordan" },
  { id: "r4", name: "Sam Chen", clients: ["northstar-ai"], avatarSeed: "sam" },
  { id: "r5", name: "Emily Foster", clients: ["helix-logistics"], avatarSeed: "emily" },
  { id: "r6", name: "Aaron Patel", clients: ["helix-logistics"], avatarSeed: "aaron" },
];

const makeBrief = (
  company: string,
  role: string,
  signal: string,
  pain: string,
  angle: string,
): Prospect["brief"] => ({
  whyPulled: [
    signal,
    `${company} shows an active buying trigger that maps to this client's ICP.`,
    `${role} owns the operational pain the sequence is built around.`,
  ],
  painPoints: [
    pain,
    "Pressure to move faster without adding process drag.",
    "Limited bandwidth for another vendor evaluation unless the first touch is sharp.",
  ],
  talkingPoints: [
    angle,
    "Keep the opening grounded in the observed signal before introducing the client.",
    "Offer a peer comparison instead of a product pitch.",
  ],
  objections: [
    {
      objection: "We are already looking at something similar",
      response:
        "That is usually a sign the problem is real. The useful angle is comparing where other teams at your stage saw the evaluation stall and what they measured before committing.",
    },
    {
      objection: "Timing is not ideal",
      response:
        "Understood. The reason for the note is that the trigger is fresh enough to make a short peer comparison useful now, even if a full evaluation waits.",
    },
  ],
  citations: [
    { label: `${company} company update`, url: `https://${company.toLowerCase().replaceAll(" ", "")}.example.com/news` },
    { label: "LinkedIn activity snapshot", url: "https://linkedin.com/recent/mock" },
    { label: "Hiring and market signal", url: "https://jobs.example.com/signal" },
  ],
});

const prospects: Prospect[] = [
  {
    id: "p1",
    clientId: "acme-saas",
    assignedRepId: "r1",
    name: "Sarah Chen",
    title: "VP Engineering",
    company: "Acme SaaS",
    location: "San Francisco, CA",
    tenure: "2.1 years",
    linkedinUrl: "https://linkedin.com/in/sarahchen-mock",
    companyUrl: "https://acmesaas.example.com",
    avatarSeed: "sarahc",
    pulledOn: "2026-06-04",
    priorityChip: { icon: "trending", label: "Engagement up 40% this week" },
    signalText: "Posted about engineering velocity 2 days ago plus her team is hiring 4 senior engineers.",
    lastTouch: "3 days ago - no reply",
    nextChannel: "email",
    score: 94,
    brief: {
      whyPulled: [
        "Acme SaaS announced $32M Series B 12 days ago.",
        "Her team posted 4 senior engineering roles in the last 30 days.",
        "She engaged with two posts about developer velocity last week.",
      ],
      painPoints: [
        "Scaling engineering velocity post-funding without losing release cadence.",
        "Hiring senior ICs in a market where mid-tier talent dilutes culture.",
        "Maintaining technical decision-making bandwidth as VP role expands.",
      ],
      talkingPoints: [
        "Lead with the velocity-vs-quality tradeoff because she has posted about it.",
        "Reference how peer VPEs at similar-stage companies handled this ramp.",
        "Tie back to Acme's specific value prop on engineering throughput.",
      ],
      objections: [
        {
          objection: "We are already evaluating something similar",
          response:
            "Totally fair. Most teams at your stage are. The reason most evaluations stall is that the velocity-vs-quality framing does not show up until month 4.",
        },
        {
          objection: "Not the right time, just closed funding",
          response:
            "The Series B timing is the reason for the note. Ninety days post-close is when the velocity question tends to hit, and a short peer comparison can be useful before the calendar gets noisy.",
        },
      ],
      citations: [
        { label: "Acme SaaS Series B announcement", url: "https://bloomberg.example.com/acme-series-b" },
        { label: "Sarah's LinkedIn activity on velocity", url: "https://linkedin.com/in/sarahchen-mock/recent" },
        { label: "Acme job postings", url: "https://linkedin.com/jobs/acme" },
      ],
    },
    drafts: {
      email: {
        subject: "scaling velocity post-Series B",
        body:
          "Sarah,\n\nSaw the Series B announcement - congrats. Also noticed you are hiring 4 senior engineers right now.\n\nQuick thought: post-funding, the velocity-vs-quality tradeoff usually shows up around month 4. Two VPEs at similar-stage companies hit this and had different playbooks.\n\nIf useful, 15 min next week to compare notes - no pitch.\n\n- Marcus",
      },
      linkedin: {
        connectMessage:
          "Sarah - saw the Acme Series B announcement, congrats. I work with VPEs at post-Series-B SaaS on the velocity scaling problem. No pitch, would love to follow your journey.",
        followUpMessage:
          "Thanks for connecting Sarah. Quick one - saw you are hiring 4 senior engineers. I have 2 VPE playbooks for post-funding velocity that might be useful. Worth 15 min next week?",
      },
      callScript: {
        opener:
          "Hey Sarah, Marcus from Uproar. Saw the Series B announcement and noticed your team is hiring 4 senior engineers. Got 60 seconds?",
        discovery: [
          "How are you thinking about the velocity-vs-quality balance as you ramp hiring?",
          "Are you seeing release cadence dip in the first 90 days post-funding?",
          "What is your playbook for keeping senior IC bandwidth on the right decisions?",
        ],
        close: "Worth 15 min next week to compare two VPE playbooks I am seeing work at your stage?",
      },
    },
  },
  {
    id: "p2",
    clientId: "acme-saas",
    assignedRepId: "r2",
    name: "Marcus Patel",
    title: "CTO",
    company: "Vectorbase",
    location: "Austin, TX",
    tenure: "3.4 years",
    linkedinUrl: "https://linkedin.com/in/marcuspatel-mock",
    companyUrl: "https://vectorbase.example.com",
    avatarSeed: "marcusp",
    pulledOn: "2026-06-04",
    priorityChip: { icon: "flame", label: "Replied - needs response" },
    signalText: "Asked for implementation examples yesterday and has a board update this afternoon.",
    lastTouch: "18 hours ago - replied",
    nextChannel: "email",
    score: 91,
    brief: makeBrief(
      "Vectorbase",
      "CTO",
      "Replied asking whether this works for engineering teams over 120 people.",
      "Keeping release quality visible while the org scales past the founder-led stage.",
      "Answer the question directly, then offer a short teardown of their current deployment workflow.",
    ),
    drafts: {
      email: {
        subject: "example for 120-person eng teams",
        body:
          "Marcus,\n\nHelpful question. The pattern we see around 120 engineers is less about adding dashboards and more about catching review bottlenecks before they become release risk.\n\nI can send the quick example, but the more useful version is probably a 12 minute teardown against your current workflow.\n\nOpen Thursday morning?\n\n- Priya",
      },
      linkedin: {
        connectMessage:
          "Marcus - appreciated your question on scaling engineering visibility. I work with teams just past the founder-led release process. Would enjoy staying connected.",
        followUpMessage:
          "Quick follow-up: I have a compact example for 100-150 person eng teams that avoids the dashboard sprawl problem. Want me to send it over?",
      },
      callScript: {
        opener: "Marcus, Priya with Uproar. Following up on your question about 120-person engineering teams.",
        discovery: [
          "Where do review bottlenecks first show up for your team?",
          "Who owns release quality visibility today?",
          "What metric do you trust enough to bring into a board update?",
        ],
        close: "Would a short workflow teardown be useful before your team evaluates another tool?",
      },
    },
  },
  {
    id: "p3",
    clientId: "acme-saas",
    assignedRepId: "r1",
    name: "Jordan Lee",
    title: "Head of Platform",
    company: "Brightstack",
    location: "New York, NY",
    tenure: "1.7 years",
    linkedinUrl: "https://linkedin.com/in/jordanlee-mock",
    companyUrl: "https://brightstack.example.com",
    avatarSeed: "jordanl",
    pulledOn: "2026-06-05",
    priorityChip: { icon: "clock", label: "Optimal contact window: next 2 hours" },
    signalText: "Historically replies between 10 AM and noon ET, and their platform team just posted a roadmap update.",
    lastTouch: "5 days ago - opened once",
    nextChannel: "call",
    score: 88,
    brief: makeBrief(
      "Brightstack",
      "Head of Platform",
      "Platform roadmap update mentions release confidence and developer workflow debt.",
      "Proving platform work reduces cycle time without forcing every team into a new process.",
      "Lead with how platform leaders quantify internal leverage for executive teams.",
    ),
    drafts: {
      email: {
        subject: "platform leverage without process drag",
        body:
          "Jordan,\n\nSaw the platform roadmap note. The release confidence section stood out because that is where platform teams usually get asked to prove leverage without slowing product teams down.\n\nI have a short pattern from another platform org that measured cycle-time lift without adding review theater.\n\nWorth comparing notes next week?\n\n- Marcus",
      },
      linkedin: {
        connectMessage:
          "Jordan - your platform roadmap note on release confidence was sharp. I work around developer workflow and platform leverage. Would be glad to connect.",
        followUpMessage:
          "Thanks Jordan. I have a quick platform-metrics pattern that keeps product teams out of process drag. Useful to send?",
      },
      callScript: {
        opener: "Jordan, Marcus with Uproar. Your platform roadmap note on release confidence caught my eye.",
        discovery: [
          "How do you currently separate process debt from tooling debt?",
          "What platform metric earns trust from product engineering?",
          "Where does release confidence break first as teams scale?",
        ],
        close: "Open to a short peer pattern on measuring platform leverage?",
      },
    },
  },
  {
    id: "p4",
    clientId: "acme-saas",
    assignedRepId: "r2",
    name: "Priya Nair",
    title: "VP Product Engineering",
    company: "OrbitLane",
    location: "Seattle, WA",
    tenure: "2.9 years",
    linkedinUrl: "https://linkedin.com/in/priyanair-mock",
    companyUrl: "https://orbitlane.example.com",
    avatarSeed: "priyan",
    pulledOn: "2026-06-05",
    priorityChip: { icon: "target", label: "Strongest ICP fit (94 score)" },
    signalText: "Runs 180-person product engineering org, closed Series B 9 months ago, and owns release quality.",
    lastTouch: "2 days ago - no reply",
    nextChannel: "linkedin",
    score: 94,
    brief: makeBrief(
      "OrbitLane",
      "VP Product Engineering",
      "Series B growth and product engineering ownership match the Acme ICP model.",
      "Balancing product velocity with architecture quality across a larger org.",
      "Use a peer-reference angle and keep the first ask low friction.",
    ),
    drafts: {
      email: {
        subject: "velocity pattern for product engineering",
        body:
          "Priya,\n\nNoticed OrbitLane is in the post-Series-B scaling window and you own both product engineering and release quality.\n\nThat combination is exactly where VPEs tend to get caught between feature velocity and architecture hygiene. I have a short peer pattern that may be useful.\n\nOpen to compare notes for 15 min?\n\n- Priya",
      },
      linkedin: {
        connectMessage:
          "Priya - your product engineering remit maps to a pattern I am seeing at post-Series-B SaaS teams. No pitch, would enjoy following your work.",
        followUpMessage:
          "Thanks for connecting. I have a concise peer pattern on velocity plus architecture quality for your stage. Want me to send it?",
      },
      callScript: {
        opener: "Priya, this is Priya Shah with Uproar. Calling because OrbitLane fits a scaling pattern we are tracking.",
        discovery: [
          "Where do velocity and architecture quality come into tension?",
          "How are product teams measuring release confidence?",
          "What would make another engineering workflow tool feel worth your time?",
        ],
        close: "Is a 15 minute peer comparison worth putting on the calendar?",
      },
    },
  },
  {
    id: "p5",
    clientId: "northstar-ai",
    assignedRepId: "r3",
    name: "Elena Brooks",
    title: "Head of ML Infrastructure",
    company: "NorthStar AI",
    location: "San Francisco, CA",
    tenure: "1.2 years",
    linkedinUrl: "https://linkedin.com/in/elenabrooks-mock",
    companyUrl: "https://northstarai.example.com",
    avatarSeed: "elena",
    pulledOn: "2026-06-04",
    priorityChip: { icon: "sparkles", label: "New signal: posted about hiring 5 engineers" },
    signalText: "Posted a hiring thread for GPU systems engineers and mentioned deployment bottlenecks.",
    lastTouch: "4 days ago - no reply",
    nextChannel: "email",
    score: 90,
    brief: makeBrief(
      "NorthStar AI",
      "Head of ML Infrastructure",
      "Hiring thread for GPU systems engineers points to infrastructure scale pressure.",
      "Reducing GPU deployment friction while preserving control and cost visibility.",
      "Lead with the cost-control angle, not generic MLOps language.",
    ),
    drafts: {
      email: {
        subject: "GPU deployment bottlenecks",
        body:
          "Elena,\n\nSaw your thread on hiring GPU systems engineers. The bottleneck you described is exactly where AI infra teams start choosing between cost control and deployment speed.\n\nWe have a short comparison from teams moving workloads closer to their own control plane without giving up orchestration speed.\n\nWorth 15 min next week?\n\n- Jordan",
      },
      linkedin: {
        connectMessage:
          "Elena - your GPU systems hiring thread was useful. I work with AI infra teams on deployment speed and cost control. Would be glad to connect.",
        followUpMessage:
          "Thanks Elena. Quick thought on the deployment bottleneck: I have a control-plane comparison that might be relevant. Want it?",
      },
      callScript: {
        opener: "Elena, Jordan with Uproar. Your GPU systems hiring thread is why I am calling.",
        discovery: [
          "Where does deployment slow down after model teams are ready?",
          "How are you managing GPU cost visibility today?",
          "What would make on-prem orchestration feel less heavy?",
        ],
        close: "Would a short comparison against cloud-native alternatives be useful?",
      },
    },
  },
  {
    id: "p6",
    clientId: "northstar-ai",
    assignedRepId: "r4",
    name: "Ravi Menon",
    title: "Technical Founder",
    company: "Cascade Labs",
    location: "Palo Alto, CA",
    tenure: "4.6 years",
    linkedinUrl: "https://linkedin.com/in/ravimenon-mock",
    companyUrl: "https://cascade.example.com",
    avatarSeed: "ravi",
    pulledOn: "2026-06-05",
    priorityChip: { icon: "rocket", label: "Their company just raised - 14 days ago" },
    signalText: "Raised seed extension and announced enterprise inference pilots in regulated markets.",
    lastTouch: "Never touched",
    nextChannel: "email",
    score: 86,
    brief: makeBrief(
      "Cascade Labs",
      "Technical Founder",
      "Seed extension and regulated pilots signal immediate infrastructure decisions.",
      "Serving enterprise inference pilots without letting cloud costs erase margin.",
      "Frame the note around runway protection and control.",
    ),
    drafts: {
      email: {
        subject: "inference margin after the raise",
        body:
          "Ravi,\n\nCongrats on the seed extension. I noticed the enterprise inference pilots in regulated markets and had one practical thought: the infra choices made now tend to set the margin profile for the next 12 months.\n\nI have a quick benchmark on teams keeping orchestration speed while pulling cost under control.\n\nUseful to compare?\n\n- Sam",
      },
      linkedin: {
        connectMessage:
          "Ravi - congrats on the seed extension. I work with technical founders thinking about inference margin and deployment control. Would enjoy connecting.",
        followUpMessage:
          "Thanks Ravi. I have a quick benchmark on inference margin for regulated pilots. Want me to send the short version?",
      },
      callScript: {
        opener: "Ravi, Sam with Uproar. Congrats on the raise - I am calling about the enterprise inference pilot note.",
        discovery: [
          "How are you thinking about infra margin for those pilots?",
          "Where does deployment control matter most for regulated customers?",
          "What would trigger a move away from pure cloud-native orchestration?",
        ],
        close: "Worth 15 minutes to compare the path other founders are taking?",
      },
    },
  },
  {
    id: "p7",
    clientId: "northstar-ai",
    assignedRepId: "r3",
    name: "Maya Okafor",
    title: "Director of AI Platform",
    company: "QuantaForge",
    location: "Boston, MA",
    tenure: "2.3 years",
    linkedinUrl: "https://linkedin.com/in/mayaokafor-mock",
    companyUrl: "https://quantaforge.example.com",
    avatarSeed: "maya",
    pulledOn: "2026-06-05",
    priorityChip: { icon: "search", label: "Opened last email 3 times in past hour" },
    signalText: "Opened the GPU orchestration email 3 times, including once from a mobile device.",
    lastTouch: "1 hour ago - opened 3 times",
    nextChannel: "call",
    score: 84,
    brief: makeBrief(
      "QuantaForge",
      "Director of AI Platform",
      "Repeated email opens suggest interest in the GPU orchestration angle.",
      "Standardizing platform deployment across research and production workloads.",
      "Call while context is fresh and reference the specific orchestration note.",
    ),
    drafts: {
      email: {
        subject: "worth a quick compare on orchestration?",
        body:
          "Maya,\n\nFollowing up on the GPU orchestration note. The teams getting traction here are usually trying to stop research and production workloads from drifting into separate infra stacks.\n\nIf that is on your plate, I can share the short comparison I referenced.\n\nOpen tomorrow?\n\n- Jordan",
      },
      linkedin: {
        connectMessage:
          "Maya - I sent a note on GPU orchestration because your AI platform remit lines up with that research-to-production problem. Would be glad to connect.",
        followUpMessage:
          "Thanks Maya. The useful piece is the research-vs-production control plane comparison. Want me to send it?",
      },
      callScript: {
        opener: "Maya, Jordan with Uproar. I sent the GPU orchestration note and wanted to catch you while the context is fresh.",
        discovery: [
          "Are research and production workloads running on the same stack today?",
          "Where do GPU costs become hardest to attribute?",
          "What is the biggest blocker to standardizing deployment?",
        ],
        close: "Would a 15 minute comparison help you pressure-test options?",
      },
    },
  },
  {
    id: "p8",
    clientId: "northstar-ai",
    assignedRepId: "r4",
    name: "Theo Grant",
    title: "ML Infrastructure Lead",
    company: "LatticeMind",
    location: "Denver, CO",
    tenure: "1.9 years",
    linkedinUrl: "https://linkedin.com/in/theogrant-mock",
    companyUrl: "https://latticemind.example.com",
    avatarSeed: "theo",
    pulledOn: "2026-06-06",
    priorityChip: { icon: "zap", label: "Bounced back to active after 30d silence" },
    signalText: "Returned to the pricing page after 30 days inactive and viewed deployment docs.",
    lastTouch: "31 days ago - no reply",
    nextChannel: "email",
    score: 81,
    brief: makeBrief(
      "LatticeMind",
      "ML Infrastructure Lead",
      "Pricing page and deployment docs activity after a quiet period suggest renewed evaluation.",
      "Avoiding lock-in while keeping infra simple enough for a small ML platform team.",
      "Acknowledge the quiet period and lead with the deployment docs signal.",
    ),
    drafts: {
      email: {
        subject: "deployment docs question",
        body:
          "Theo,\n\nCircling back because it looks like deployment docs may be back on the table for your team.\n\nThe question I would pressure-test is whether you need cloud convenience or control-plane portability. The answer changes the whole evaluation.\n\nWorth a quick compare this week?\n\n- Sam",
      },
      linkedin: {
        connectMessage:
          "Theo - I work with ML infra teams comparing cloud convenience with deployment control. Your remit at LatticeMind looked relevant.",
        followUpMessage:
          "Thanks Theo. I have a simple framework for the cloud convenience vs control-plane portability decision. Useful to send?",
      },
      callScript: {
        opener: "Theo, Sam with Uproar. Reaching back out because deployment docs may be relevant again.",
        discovery: [
          "What restarted the infrastructure evaluation?",
          "How important is portability versus cloud convenience?",
          "Who else weighs in when deployment architecture changes?",
        ],
        close: "Can I send the short framework and compare notes for 10 minutes?",
      },
    },
  },
  {
    id: "p9",
    clientId: "helix-logistics",
    assignedRepId: "r5",
    name: "Dana Wright",
    title: "VP Operations",
    company: "Helix Logistics",
    location: "Chicago, IL",
    tenure: "3.1 years",
    linkedinUrl: "https://linkedin.com/in/danawright-mock",
    companyUrl: "https://helixlogistics.example.com",
    avatarSeed: "dana",
    pulledOn: "2026-06-04",
    priorityChip: { icon: "calendar", label: "Calendar opened - booking imminent" },
    signalText: "Viewed calendar link twice after opening supplier risk case study.",
    lastTouch: "Yesterday - clicked calendar",
    nextChannel: "email",
    score: 89,
    brief: makeBrief(
      "Helix Logistics",
      "VP Operations",
      "Calendar activity after supplier risk content indicates active interest.",
      "Reducing supplier surprises without adding another procurement workflow.",
      "Keep the follow-up direct and make scheduling the obvious next step.",
    ),
    drafts: {
      email: {
        subject: "supplier risk example",
        body:
          "Dana,\n\nSaw you had a look at the supplier risk case study. The useful part is not the alerting itself - it is closing the loop into the PO workflow before a late order becomes a customer problem.\n\nI can walk through the example in 15 minutes if helpful.\n\nDoes Thursday work?\n\n- Emily",
      },
      linkedin: {
        connectMessage:
          "Dana - I work with ops leaders on supplier risk and PO workflow automation. Your remit at Helix looked very relevant.",
        followUpMessage:
          "Thanks Dana. The case study takeaway is closing supplier risk into the PO workflow. Want me to send the 2 minute summary?",
      },
      callScript: {
        opener: "Dana, Emily with Uproar. I saw the supplier risk case study may have been relevant.",
        discovery: [
          "Where do supplier surprises usually surface first?",
          "How much of that response still lives in email?",
          "What makes a risk alert actionable for your operations team?",
        ],
        close: "Would it be useful to walk through the PO workflow example?",
      },
    },
  },
  {
    id: "p10",
    clientId: "helix-logistics",
    assignedRepId: "r6",
    name: "Nico Alvarez",
    title: "Director of Supply Chain",
    company: "ForgeWorks",
    location: "Phoenix, AZ",
    tenure: "2.6 years",
    linkedinUrl: "https://linkedin.com/in/nicoalvarez-mock",
    companyUrl: "https://forgeworks.example.com",
    avatarSeed: "nico",
    pulledOn: "2026-06-05",
    priorityChip: { icon: "users", label: "Connected with peer at competitor - warm intro path" },
    signalText: "New LinkedIn connection with a Helix customer champion at a similar manufacturer.",
    lastTouch: "6 days ago - LinkedIn viewed",
    nextChannel: "linkedin",
    score: 83,
    brief: makeBrief(
      "ForgeWorks",
      "Director of Supply Chain",
      "Connection to a customer champion creates a credible peer-reference path.",
      "Shortening supplier issue response time across distributed plants.",
      "Lead with the peer path and ask permission to share a relevant workflow.",
    ),
    drafts: {
      email: {
        subject: "supplier workflow peer example",
        body:
          "Nico,\n\nNoticed you are connected with a supply chain leader using a similar supplier-risk workflow at a peer manufacturer.\n\nThe relevant piece is how they moved from alerts to PO action without forcing planners into a separate system.\n\nOpen to a quick comparison?\n\n- Aaron",
      },
      linkedin: {
        connectMessage:
          "Nico - saw a peer connection around supplier-risk workflows. I work with supply chain teams reducing order-to-delivery delays. Would be glad to connect.",
        followUpMessage:
          "Thanks Nico. I can share the peer workflow pattern around supplier alerts turning into PO actions. Useful?",
      },
      callScript: {
        opener: "Nico, Aaron with Uproar. I am calling because a peer workflow may be relevant to ForgeWorks.",
        discovery: [
          "How do supplier issues get routed to planners today?",
          "Where does PO follow-up slow down?",
          "Do plant-level teams see risk alerts early enough to act?",
        ],
        close: "Worth 15 minutes to compare against a similar manufacturer?",
      },
    },
  },
  {
    id: "p11",
    clientId: "helix-logistics",
    assignedRepId: "r5",
    name: "Iris Coleman",
    title: "COO",
    company: "Midwest Components",
    location: "Detroit, MI",
    tenure: "5.2 years",
    linkedinUrl: "https://linkedin.com/in/iriscoleman-mock",
    companyUrl: "https://midwestcomponents.example.com",
    avatarSeed: "iris",
    pulledOn: "2026-06-06",
    priorityChip: { icon: "message", label: "Replied to public post about tariff risk" },
    signalText: "Commented on a tariff-risk thread and mentioned supplier visibility as a board topic.",
    lastTouch: "Never touched",
    nextChannel: "email",
    score: 82,
    brief: makeBrief(
      "Midwest Components",
      "COO",
      "Public tariff-risk comment names supplier visibility as an executive priority.",
      "Giving leadership an earlier view of supplier risk before margin hits.",
      "Use executive language: margin, board visibility, and response time.",
    ),
    drafts: {
      email: {
        subject: "supplier visibility and tariff risk",
        body:
          "Iris,\n\nYour comment on tariff risk stood out, especially the supplier visibility point. For operators, the hard part is not spotting risk - it is knowing which PO or customer promise gets affected first.\n\nI have a short workflow example built around that board-level visibility question.\n\nWorth sharing?\n\n- Emily",
      },
      linkedin: {
        connectMessage:
          "Iris - your tariff-risk comment on supplier visibility was sharp. I work with ops teams turning risk signals into earlier action.",
        followUpMessage:
          "Thanks Iris. I have a concise workflow example on supplier visibility before margin impact. Want me to send it?",
      },
      callScript: {
        opener: "Iris, Emily with Uproar. Your tariff-risk comment is what prompted my call.",
        discovery: [
          "How does supplier risk get elevated to the executive team today?",
          "Which risks are hardest to tie to customer commitments?",
          "What would make board-level visibility more actionable?",
        ],
        close: "Can I send over the workflow example and compare notes briefly?",
      },
    },
  },
  {
    id: "p12",
    clientId: "helix-logistics",
    assignedRepId: "r6",
    name: "Owen Park",
    title: "VP Manufacturing Operations",
    company: "Aster Machines",
    location: "Atlanta, GA",
    tenure: "1.8 years",
    linkedinUrl: "https://linkedin.com/in/owenpark-mock",
    companyUrl: "https://astermachines.example.com",
    avatarSeed: "owen",
    pulledOn: "2026-06-06",
    priorityChip: { icon: "mic", label: "Spoke at conference last week" },
    signalText: "Conference panel covered late supplier changes and order-to-delivery compression.",
    lastTouch: "2 days ago - call missed",
    nextChannel: "call",
    score: 80,
    brief: makeBrief(
      "Aster Machines",
      "VP Manufacturing Operations",
      "Conference remarks reveal active concern around late supplier changes.",
      "Compressing order-to-delivery time while protecting plant schedules.",
      "Reference his panel and avoid a generic supply-chain opener.",
    ),
    drafts: {
      email: {
        subject: "your panel on late supplier changes",
        body:
          "Owen,\n\nCaught the summary of your conference panel on late supplier changes. The line that stood out was how quickly one delay can ripple into plant scheduling.\n\nWe have a workflow example that connects supplier risk to PO action earlier in the process.\n\nWould that be useful to compare?\n\n- Aaron",
      },
      linkedin: {
        connectMessage:
          "Owen - your panel on late supplier changes was relevant to work I do with manufacturing ops teams. Would be glad to connect.",
        followUpMessage:
          "Thanks Owen. I have a short example on connecting supplier risk to PO action before plant schedules move. Useful?",
      },
      callScript: {
        opener: "Owen, Aaron with Uproar. I saw the summary of your panel on late supplier changes.",
        discovery: [
          "Which supplier changes create the most plant schedule risk?",
          "How early do planners know a PO needs intervention?",
          "Where is order-to-delivery compression hardest to maintain?",
        ],
        close: "Worth a short compare on how similar teams are closing that loop?",
      },
    },
  },
];

const sequences: Record<string, SequenceStep[]> = {
  "acme-saas": [
    {
      day: "Day 0",
      channel: "email",
      title: "Initial value email",
      status: "Active",
      performance: "42% open",
      template:
        "<uproar>Lead with a fresh business trigger and one observed operational pain.</uproar>\n\n<client>Reference Series B hiring pressure and engineering velocity for post-funding VPEs.</client>\n\n<uproar>Close with a low-friction peer comparison ask.</uproar>",
    },
    {
      day: "Day 1",
      channel: "call",
      title: "First call attempt",
      status: "Active",
      performance: "12 connects",
      template:
        "<uproar>Open with the exact trigger and ask for 60 seconds.</uproar>\n\n<client>Mention release cadence, senior IC bandwidth, and Acme's deploy-time benchmark.</client>",
    },
    {
      day: "Day 2",
      channel: "linkedin",
      title: "Contextual connection",
      status: "Active",
      performance: "31% accept",
      template:
        "<uproar>Keep the connection request below 240 characters and avoid pitching.</uproar>\n\n<client>Use the velocity-vs-quality language from the Acme SaaS ICP.</client>",
    },
    {
      day: "Day 4",
      channel: "email",
      title: "Peer pattern follow-up",
      status: "Active",
      performance: "18% reply",
      template:
        "<uproar>Send one useful peer pattern, not a feature list.</uproar>\n\n<client>Compare two post-Series-B engineering teams that improved release confidence.</client>",
    },
    {
      day: "Day 6",
      channel: "call",
      title: "Signal-based call",
      status: "Drafted",
      performance: "Ready",
      template:
        "<uproar>Use the latest activity signal to justify the call.</uproar>\n\n<client>Reference hiring, funding, or platform roadmap language when present.</client>",
    },
    {
      day: "Day 8",
      channel: "linkedin",
      title: "Comment assist",
      status: "Active",
      performance: "9 touches",
      template:
        "<uproar>Engage with a recent public post before sending the next ask.</uproar>\n\n<client>Use engineering throughput and release confidence as the comment lens.</client>",
    },
    {
      day: "Day 11",
      channel: "email",
      title: "Board-metric angle",
      status: "Active",
      performance: "36% open",
      template:
        "<uproar>Escalate from team pain to executive metric.</uproar>\n\n<client>Position deploy-time reduction and test coverage as board-safe metrics.</client>",
    },
    {
      day: "Day 14",
      channel: "call",
      title: "Final live attempt",
      status: "Active",
      performance: "7 connects",
      template:
        "<uproar>Keep the final live attempt concise and specific.</uproar>\n\n<client>Ask if the velocity ramp is worth comparing with another VPE's playbook.</client>",
    },
    {
      day: "Day 18",
      channel: "email",
      title: "Breakup with asset",
      status: "Active",
      performance: "11% reply",
      template:
        "<uproar>Leave behind a useful asset and close the loop cleanly.</uproar>\n\n<client>Offer the post-Series-B engineering velocity checklist.</client>",
    },
  ],
  "northstar-ai": [],
  "helix-logistics": [],
};

sequences["northstar-ai"] = sequences["acme-saas"].map((step) => ({
  ...step,
  template: step.template
    .replaceAll("Series B", "Series A")
    .replaceAll("engineering velocity", "GPU deployment control")
    .replaceAll("release confidence", "inference reliability")
    .replaceAll("Acme SaaS", "NorthStar AI"),
}));
sequences["helix-logistics"] = sequences["acme-saas"].map((step) => ({
  ...step,
  template: step.template
    .replaceAll("Series B", "Series C")
    .replaceAll("engineering velocity", "supplier risk response")
    .replaceAll("release confidence", "order-to-delivery visibility")
    .replaceAll("Acme SaaS", "Helix Logistics"),
}));

const activity = Array.from({ length: 54 }, (_, index) => {
  const prospect = prospects[index % prospects.length];
  const rep = reps.find((item) => item.id === prospect.assignedRepId) ?? reps[0];
  const actions = [
    "sent email to",
    "logged call with",
    "added LinkedIn touch for",
    "received reply from",
    "opened task for",
    "booked meeting with",
  ];
  return {
    id: `a${index + 1}`,
    clientId: prospect.clientId,
    repId: rep.id,
    prospectId: prospect.id,
    rep: rep.name,
    prospect: prospect.name,
    action: actions[index % actions.length],
    time: `${(index % 23) + 1}h ago`,
    needsResponse: index % 17 === 3,
  };
});

const portfolioActivity = Array.from({ length: 30 }, (_, index) => ({
  day: `${index + 1}`,
  email: 18 + ((index * 7) % 24),
  call: 8 + ((index * 5) % 17),
  linkedin: 6 + ((index * 3) % 15),
}));

const healthCopy: Record<Health, string> = {
  green: "On track",
  yellow: "Watch",
  red: "Action needed",
};

const channelIcons: Record<Channel, typeof Mail> = {
  email: Mail,
  call: Phone,
  linkedin: Users,
};

const navByRole: Record<Role, { label: string; path: string; icon: typeof LayoutDashboard }[]> = {
  "Matt (CEO)": [
    { label: "Portfolio Command Center", path: "/", icon: LayoutDashboard },
    { label: "Per-Client View", path: "/clients/acme-saas", icon: Briefcase },
    { label: "Analytics", path: "/analytics", icon: BarChart3 },
    { label: "Knowledge Base", path: "/kb", icon: BookOpen },
    { label: "Onboarding", path: "/onboarding", icon: Database },
  ],
  "Sales Manager": [
    { label: "Per-Client View", path: "/clients/acme-saas", icon: Briefcase },
    { label: "Sequence Library", path: "/clients/acme-saas/sequence", icon: CircleDot },
    { label: "Analytics", path: "/analytics", icon: BarChart3 },
    { label: "Knowledge Base", path: "/kb", icon: BookOpen },
  ],
  Rep: [
    { label: "Today's Queue", path: "/rep", icon: Headphones },
    { label: "My Prospects", path: "/rep", icon: Users },
    { label: "Sequence Reference", path: "/clients/acme-saas/sequence", icon: CircleDot },
  ],
};

const roleDefaults: Record<Role, string> = {
  "Matt (CEO)": "/",
  "Sales Manager": "/clients/acme-saas",
  Rep: "/rep",
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function avatar(seed: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundColor=1c212b&textColor=f5f2ea`;
}

function formatPct(value: number) {
  return `${Math.round(value * 1000) / 10}%`;
}

function usePathnameState() {
  const [path, setPath] = useState("/");

  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return [path, navigate] as const;
}

export default function DemoApp() {
  const [path, navigate] = usePathnameState();
  const [tenant, setTenant] = useState("portfolio");
  const [role, setRole] = useState<Role>("Matt (CEO)");
  const [toast, setToast] = useState("");
  const [sequenceStep, setSequenceStep] = useState<SequenceStep | null>(null);
  const [activityDetail, setActivityDetail] = useState<(typeof activity)[number] | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const selectedClients = tenant === "portfolio" ? clients : clients.filter((client) => client.id === tenant);
  const selectedClient = selectedClients[0] ?? clients[0];
  const route = getRoute(path);

  return (
    <div className="min-h-screen text-textPrimary">
      <TopNav
        role={role}
        tenant={tenant}
        onTenantChange={setTenant}
        onRoleChange={(nextRole) => {
          setRole(nextRole);
          navigate(roleDefaults[nextRole]);
        }}
      />
      <div className="mx-auto flex w-full max-w-[1440px] gap-6 px-4 pb-10 pt-6 md:px-6">
        <Sidebar role={role} path={path} tenant={tenant} navigate={navigate} />
        <main className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {route.type === "portfolio" && (
                <PortfolioScreen clients={selectedClients} navigate={navigate} />
              )}
              {route.type === "onboarding" && <OnboardingScreen navigate={navigate} />}
              {route.type === "client" && (
                <ClientScreen
                  client={clients.find((client) => client.id === route.id) ?? selectedClient}
                  navigate={navigate}
                  openActivity={setActivityDetail}
                />
              )}
              {route.type === "sequence" && (
                <SequenceScreen
                  client={clients.find((client) => client.id === route.id) ?? selectedClient}
                  openStep={setSequenceStep}
                />
              )}
              {route.type === "rep" && (
                <RepQueueScreen tenant={tenant} navigate={navigate} />
              )}
              {route.type === "prospect" && (
                <ProspectScreen
                  prospect={prospects.find((prospect) => prospect.id === route.id) ?? prospects[0]}
                  showToast={showToast}
                />
              )}
              {route.type === "analytics" && (
                <AnalyticsScreen clients={selectedClients} showToast={showToast} />
              )}
              {route.type === "kb" && <KnowledgeBaseScreen showToast={showToast} navigate={navigate} />}
              <Footer />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <SequenceModal step={sequenceStep} onClose={() => setSequenceStep(null)} />
      <ActivityModal activity={activityDetail} onClose={() => setActivityDetail(null)} />
      <Toast message={toast} />
    </div>
  );
}

function getRoute(path: string):
  | { type: "portfolio" }
  | { type: "onboarding" }
  | { type: "client"; id: string }
  | { type: "sequence"; id: string }
  | { type: "rep" }
  | { type: "prospect"; id: string }
  | { type: "analytics" }
  | { type: "kb" } {
  const parts = path.split("/").filter(Boolean);
  if (path === "/") return { type: "portfolio" };
  if (parts[0] === "onboarding") return { type: "onboarding" };
  if (parts[0] === "clients" && parts[2] === "sequence") return { type: "sequence", id: parts[1] };
  if (parts[0] === "clients") return { type: "client", id: parts[1] ?? "acme-saas" };
  if (parts[0] === "rep" && parts[1] === "prospect") return { type: "prospect", id: parts[2] ?? "p1" };
  if (parts[0] === "rep") return { type: "rep" };
  if (parts[0] === "analytics") return { type: "analytics" };
  if (parts[0] === "kb") return { type: "kb" };
  return { type: "portfolio" };
}

function TopNav({
  role,
  tenant,
  onTenantChange,
  onRoleChange,
}: {
  role: Role;
  tenant: string;
  onTenantChange: (tenant: string) => void;
  onRoleChange: (role: Role) => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <div className="leading-none">
            <div className="text-2xl font-semibold italic tracking-tight text-primary">uproar</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-primary/70">
              Growth Engine
            </div>
          </div>
          <SelectShell icon={ChevronDown}>
            <select value={tenant} onChange={(event) => onTenantChange(event.target.value)}>
              <option value="portfolio">Uproar Portfolio</option>
              {clients.map((client) => (
                <option value={client.id} key={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </SelectShell>
        </div>
        <div className="flex items-center gap-3">
          <SelectShell icon={UserRound}>
            <select value={role} onChange={(event) => onRoleChange(event.target.value as Role)}>
              <option>Matt (CEO)</option>
              <option>Sales Manager</option>
              <option>Rep</option>
            </select>
          </SelectShell>
          <img className="h-8 w-8 rounded-full border border-borderSubtle" src={avatar(role)} alt="" />
        </div>
      </div>
    </header>
  );
}

function SelectShell({ children, icon: Icon }: { children: React.ReactNode; icon: typeof ChevronDown }) {
  return (
    <div className="relative hidden min-w-[150px] items-center rounded-md border border-borderSubtle bg-background/70 text-sm text-textSecondary shadow-sm sm:flex">
      <Icon className="pointer-events-none absolute left-3 h-4 w-4 text-primary" />
      <div className="w-full [&_select]:w-full [&_select]:appearance-none [&_select]:bg-transparent [&_select]:py-2 [&_select]:pl-9 [&_select]:pr-8 [&_select]:outline-none">
        {children}
      </div>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-textMuted" />
    </div>
  );
}

function Sidebar({
  role,
  path,
  tenant,
  navigate,
}: {
  role: Role;
  path: string;
  tenant: string;
  navigate: (path: string) => void;
}) {
  const nav = navByRole[role].map((item) => {
    if (item.path.includes("acme-saas") && tenant !== "portfolio") {
      return { ...item, path: item.path.replace("acme-saas", tenant) };
    }
    return item;
  });

  return (
    <aside className="sticky top-[88px] hidden h-[calc(100vh-112px)] w-60 shrink-0 flex-col justify-between md:flex">
      <nav className="space-y-2">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = path === item.path || (item.path !== "/" && path.startsWith(item.path));
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={cx(
                "flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition",
                active
                  ? "border-primary/40 bg-[rgba(184,165,105,0.12)] text-textPrimary"
                  : "border-transparent text-textSecondary hover:border-borderSubtle hover:bg-surface",
              )}
            >
              <Icon className="h-4 w-4 text-primary" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <div className="pt-3">
          <p className="px-3 text-xs font-medium uppercase tracking-[0.18em] text-textMuted">Clients</p>
          <div className="mt-2 space-y-1">
            {clients.map((client) => (
              <button
                key={client.id}
                onClick={() => navigate(`/clients/${client.id}`)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-textSecondary transition hover:bg-surface hover:text-textPrimary"
              >
                <span>{client.name}</span>
                <StatusDot health={client.health} />
              </button>
            ))}
          </div>
        </div>
      </nav>
      <div className="rounded-md border border-border bg-surface p-3 text-xs leading-5 text-textMuted">
        Visual prototype. Mock data only. HubSpot, AI generation, and persistence are simulated.
      </div>
    </aside>
  );
}

function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight text-textPrimary sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-3xl text-sm leading-6 text-textSecondary">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Card({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cx(
        "rounded-md border border-border bg-surface p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]",
        onClick && "cursor-pointer transition hover:border-primary/45 hover:bg-surfaceElevated",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Button({
  children,
  onClick,
  variant = "secondary",
  icon: Icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  icon?: typeof ArrowRight;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition",
        variant === "primary" && "border-primary bg-primary text-background hover:bg-primaryHover",
        variant === "secondary" && "border-borderSubtle bg-surfaceElevated text-textPrimary hover:border-primary/50",
        variant === "ghost" && "border-transparent text-textSecondary hover:bg-surfaceElevated hover:text-textPrimary",
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "primary" }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
        tone === "neutral" && "border-borderSubtle bg-surfaceElevated text-textSecondary",
        tone === "success" && "border-success/30 bg-success/10 text-success",
        tone === "warning" && "border-warning/35 bg-warning/10 text-warning",
        tone === "danger" && "border-danger/35 bg-danger/10 text-danger",
        tone === "primary" && "border-primary/35 bg-[rgba(184,165,105,0.12)] text-primary",
      )}
    >
      {children}
    </span>
  );
}

function PortfolioScreen({ clients: visibleClients, navigate }: { clients: Client[]; navigate: (path: string) => void }) {
  const touches = visibleClients.reduce((sum, client) => sum + client.metrics.touchesWeek, 0);
  const meetings = visibleClients.reduce((sum, client) => sum + client.metrics.meetingsBookedWeek, 0);
  const activeReps = new Set(reps.filter((rep) => rep.clients.some((id) => visibleClients.some((client) => client.id === id))).map((rep) => rep.id)).size;

  return (
    <section>
      <PageHeader title="Portfolio Command Center" subtitle="All clients, real-time. Every tenant, pod, and outbound motion in one operating view." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Active Clients" value={visibleClients.length.toString()} subtext="all active engagements" icon={Briefcase} />
        <Metric label="Active Reps" value={activeReps.toString()} subtext="across all pods" icon={Users} />
        <Metric label="Meetings Booked" value={meetings.toString()} subtext="+3 from last week" icon={CalendarDays} positive />
        <Metric label="Total Touches" value={touches.toString()} subtext="+12% WoW" icon={Zap} positive />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card className="h-[360px]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Portfolio activity</h2>
              <p className="text-sm text-textSecondary">Last 30 days by channel</p>
            </div>
            <Badge tone="primary">Live mock</Badge>
          </div>
          <ActivityAreaChart data={portfolioActivity} />
        </Card>
        <Card className="border-l-4 border-l-primary">
          <Sparkles className="mb-4 h-8 w-8 text-primary" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI insight</p>
          <h2 className="mt-2 text-xl font-semibold">What is working</h2>
          <p className="mt-4 text-sm leading-7 text-textSecondary">
            Acme SaaS connect rate is up 23% week-over-week. The new VP Engineering angle is landing.
            NorthStar AI is below baseline on call connect rate; consider reviewing call window timing for
            SF-based prospects.
          </p>
        </Card>
      </div>
      <Card className="mt-4 overflow-hidden p-0">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-semibold">Client health</h2>
        </div>
        <div className="overflow-x-auto thin-scrollbar">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.16em] text-textMuted">
              <tr className="border-b border-border">
                <th className="px-5 py-3">Client</th>
                <th className="px-5 py-3">Active reps</th>
                <th className="px-5 py-3">Touches</th>
                <th className="px-5 py-3">Connect rate</th>
                <th className="px-5 py-3">Convert rate</th>
                <th className="px-5 py-3">Trend</th>
                <th className="px-5 py-3">Health</th>
              </tr>
            </thead>
            <tbody>
              {visibleClients.map((client, index) => (
                <tr
                  key={client.id}
                  onClick={() => navigate(`/clients/${client.id}`)}
                  className="cursor-pointer border-b border-border/70 transition last:border-0 hover:bg-surfaceElevated"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <LogoMark label={client.name} />
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-xs text-textMuted">{client.industry}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">{client.repsAssigned}</td>
                  <td className="px-5 py-4">{client.metrics.touchesWeek}</td>
                  <td className="px-5 py-4">{formatPct(client.metrics.connectRate)}</td>
                  <td className="px-5 py-4">{formatPct(client.metrics.convertRate)}</td>
                  <td className="h-14 w-36 px-5 py-2">
                    <SparkChart data={sparkline(index).map((item) => item.v)} />
                  </td>
                  <td className="px-5 py-4">
                    <HealthBadge health={client.health} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}

function Metric({
  label,
  value,
  subtext,
  icon: Icon,
  positive,
}: {
  label: string;
  value: string;
  subtext: string;
  icon: typeof Briefcase;
  positive?: boolean;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-textSecondary">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
          <p className={cx("mt-2 text-xs", positive ? "text-success" : "text-textMuted")}>{subtext}</p>
        </div>
        <div className="rounded-md border border-primary/20 bg-[rgba(184,165,105,0.12)] p-2 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

function ClientScreen({
  client,
  navigate,
  openActivity,
}: {
  client: Client;
  navigate: (path: string) => void;
  openActivity: (item: (typeof activity)[number]) => void;
}) {
  const clientActivity = activity.filter((item) => item.clientId === client.id).slice(0, 12);
  const sequenceList = [
    "VP Engineering Outbound - 8 steps",
    "Founder Re-Engagement - 6 steps",
    "Champion Nurture - 10 steps",
  ];

  return (
    <section>
      <PageHeader
        eyebrow="Client deep dive"
        title={client.name}
        subtitle={`${client.industry} | ${client.stage} | ${client.size} employees | ${client.icpSummary}`}
        action={
          <div className="flex gap-2">
            <Button onClick={() => navigate("/kb")} icon={BookOpen}>Manage KB</Button>
            <Button onClick={() => navigate(`/clients/${client.id}/sequence`)} variant="primary" icon={ArrowRight}>View Sequence</Button>
          </div>
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Badge tone="success">Active</Badge>
        <Badge tone="primary">{client.activeSequences} sequences live</Badge>
        <Badge>{client.repsAssigned} reps assigned</Badge>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Pipeline funnel</h2>
                <p className="text-sm text-textSecondary">Touches to SQLs with week-over-week deltas</p>
              </div>
              <Badge tone="primary">{client.metrics.connectRateWoW} connect</Badge>
            </div>
            <Funnel />
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="text-lg font-semibold">Active sequences</h2>
              <div className="mt-4 space-y-3">
                {sequenceList.map((name, index) => (
                  <button
                    key={name}
                    onClick={() => navigate(`/clients/${client.id}/sequence`)}
                    className="flex w-full items-center justify-between rounded-md border border-borderSubtle bg-background/40 p-3 text-left transition hover:border-primary/50"
                  >
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="mt-1 flex gap-2 text-xs text-textMuted">
                        <Mail className="h-3.5 w-3.5" /> <Phone className="h-3.5 w-3.5" /> <Users className="h-3.5 w-3.5" />
                        {47 - index * 9} prospects in flight
                      </p>
                    </div>
                    <Badge tone={index === 1 ? "warning" : "success"}>{index === 1 ? "Needs review" : "Performing"}</Badge>
                  </button>
                ))}
              </div>
            </Card>
            <Card>
              <h2 className="text-lg font-semibold">Recent activity</h2>
              <div className="mt-4 space-y-3">
                {clientActivity.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => openActivity(item)}
                    className={cx(
                      "flex w-full items-start gap-3 rounded-md border p-3 text-left transition hover:border-primary/40",
                      item.needsResponse ? "border-danger/35 bg-danger/5" : "border-borderSubtle bg-background/40",
                    )}
                  >
                    <img className="h-8 w-8 rounded-full" src={avatar(item.rep)} alt="" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm">
                        <span className="font-medium">{item.rep}</span> {item.action}{" "}
                        <span className="text-primary">{item.prospect}</span>
                      </span>
                      <span className="mt-1 block text-xs text-textMuted">{item.time}</span>
                    </span>
                    {item.needsResponse && <span className="mt-1 h-2 w-2 rounded-full bg-danger" />}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>
        <ClientKbCard client={client} navigate={navigate} />
      </div>
    </section>
  );
}

function Funnel() {
  const stages = [
    { label: "Touches", value: 1247, width: "100%", delta: "+12%" },
    { label: "Conversations", value: 148, width: "72%", delta: "+8%" },
    { label: "Meetings Booked", value: 32, width: "45%", delta: "+3" },
    { label: "SQLs", value: 11, width: "28%", delta: "+2" },
  ];
  return (
    <div className="space-y-4">
      {stages.map((stage, index) => (
        <div key={stage.label} className="grid items-center gap-3 md:grid-cols-[150px_1fr_70px]">
          <div>
            <p className="font-medium">{stage.label}</p>
            {index > 0 && <p className="text-xs text-textMuted">{["11.9%", "21.6%", "34.4%"][index - 1]} conversion</p>}
          </div>
          <div className="h-12 rounded-md border border-border bg-background/60 p-1">
            <div className="flex h-full items-center rounded bg-[linear-gradient(90deg,#b8a569,#7f7658)] px-3 text-sm font-semibold text-background" style={{ width: stage.width }}>
              {stage.value.toLocaleString()}
            </div>
          </div>
          <Badge tone="success">{stage.delta}</Badge>
        </div>
      ))}
    </div>
  );
}

function ClientKbCard({ client, navigate }: { client: Client; navigate: (path: string) => void }) {
  const [open, setOpen] = useState("ICP");
  const entries = [
    ["ICP", client.kb.icp],
    ["USP", client.kb.usp],
    ["Competitors", client.kb.competitors.join(", ")],
    ["Success Criteria", client.kb.successCriteria],
  ];
  return (
    <Card className="sticky top-[88px] h-fit">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Client KB</h2>
          <p className="mt-1 text-xs text-textMuted">Last updated Jun 6, 2026</p>
        </div>
        <Button variant="ghost" onClick={() => navigate(`/kb?client=${client.id}`)} icon={BookOpen}>Edit</Button>
      </div>
      <div className="mt-4 space-y-2">
        {entries.map(([title, body]) => (
          <div key={title} className="rounded-md border border-borderSubtle">
            <button onClick={() => setOpen(open === title ? "" : title)} className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium">
              {title}
              <ChevronDown className={cx("h-4 w-4 transition", open === title && "rotate-180")} />
            </button>
            {open === title && <p className="px-3 pb-3 text-sm leading-6 text-textSecondary">{body}</p>}
          </div>
        ))}
      </div>
    </Card>
  );
}

function RepQueueScreen({ tenant, navigate }: { tenant: string; navigate: (path: string) => void }) {
  const [filter, setFilter] = useState("All");
  const visible = prospects.filter((prospect) => {
    if (tenant !== "portfolio" && prospect.clientId !== tenant) return false;
    if (filter === "All") return true;
    if (clients.some((client) => client.name === filter)) {
      return clients.find((client) => client.name === filter)?.id === prospect.clientId;
    }
    if (filter === "By channel") return prospect.nextChannel === "email";
    if (filter === "By priority") return prospect.score >= 88;
    return true;
  });

  return (
    <section>
      <PageHeader
        eyebrow="Rep workspace"
        title="Today's Queue"
        subtitle={`${visible.length} prospects ready - prioritized by the engine with specific rationale for the next best action.`}
      />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 thin-scrollbar">
        {["All", ...clients.map((client) => client.name), "By channel", "By priority"].map((chip) => (
          <button
            key={chip}
            onClick={() => setFilter(chip)}
            className={cx(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition",
              filter === chip ? "border-primary bg-[rgba(184,165,105,0.12)] text-primary" : "border-borderSubtle text-textSecondary hover:text-textPrimary",
            )}
          >
            {chip}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {visible.length === 0 && <Card className="text-sm text-textSecondary">No prospects match this view. Try a different filter.</Card>}
        {visible.map((prospect) => (
          <ProspectCard key={prospect.id} prospect={prospect} onClick={() => navigate(`/rep/prospect/${prospect.id}`)} />
        ))}
      </div>
    </section>
  );
}

function ProspectCard({ prospect, onClick }: { prospect: Prospect; onClick: () => void }) {
  const client = clients.find((item) => item.id === prospect.clientId) ?? clients[0];
  const ChannelIcon = channelIcons[prospect.nextChannel];
  return (
    <Card onClick={onClick} className="p-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(220px,0.8fr)_1.5fr_auto] lg:items-center">
        <div className="flex items-center gap-3">
          <img className="h-11 w-11 rounded-full border border-borderSubtle" src={avatar(prospect.avatarSeed)} alt="" />
          <div className="min-w-0">
            <p className="truncate font-medium">{prospect.name}</p>
            <p className="truncate text-sm text-textSecondary">{prospect.title} at {prospect.company}</p>
            <p className="mt-1 text-xs text-textMuted">{client.name}</p>
          </div>
        </div>
        <div>
          <PriorityChip prospect={prospect} />
          <p className="mt-2 text-sm leading-6 text-textSecondary">Pulled because: {prospect.signalText}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-textMuted">
            <span>Last touch: {prospect.lastTouch}</span>
            <span className="flex items-center gap-1"><ChannelIcon className="h-3.5 w-3.5" /> Next: {prospect.nextChannel}</span>
          </div>
        </div>
        <Button variant="primary" icon={ArrowRight}>View Brief & Outreach</Button>
      </div>
    </Card>
  );
}

function PriorityChip({ prospect }: { prospect: Prospect }) {
  const iconMap: Record<string, typeof TrendingUp> = {
    trending: TrendingUp,
    flame: Flame,
    clock: Clock,
    target: Target,
    sparkles: Sparkles,
    rocket: Rocket,
    search: Search,
    zap: Zap,
    calendar: CalendarDays,
    users: Users,
    message: MessageCircle,
    mic: Headphones,
  };
  const Icon = iconMap[prospect.priorityChip.icon] ?? Sparkles;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-[rgba(184,165,105,0.12)] px-3 py-1.5 text-xs font-semibold text-primary">
      <Icon className="h-4 w-4" />
      {prospect.priorityChip.label}
    </span>
  );
}

function ProspectScreen({ prospect, showToast }: { prospect: Prospect; showToast: (message: string) => void }) {
  const [tab, setTab] = useState<"Email" | "LinkedIn" | "Call Script">("Email");
  const [loading, setLoading] = useState(true);
  const [variant, setVariant] = useState(0);
  const rep = reps.find((item) => item.id === prospect.assignedRepId) ?? reps[0];

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 1500);
    return () => window.clearTimeout(timer);
  }, [prospect.id, variant]);

  return (
    <section>
      <Card className="mb-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <img className="h-16 w-16 rounded-full border border-borderSubtle" src={avatar(prospect.avatarSeed)} alt="" />
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{prospect.name}</h1>
              <p className="text-sm text-textSecondary">
                {prospect.title}, {prospect.company} - {prospect.tenure}
              </p>
              <p className="mt-1 text-xs text-textMuted">{prospect.location} | Pulled by engine on {prospect.pulledOn}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon={Users} onClick={() => window.open(prospect.linkedinUrl, "_blank")}>LinkedIn</Button>
            <Button icon={Globe} onClick={() => window.open(prospect.companyUrl, "_blank")}>Website</Button>
          </div>
        </div>
      </Card>
      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-4">
          {loading ? (
            <SkeletonBrief />
          ) : (
            <>
              <BriefSection icon={Target} title="Why we pulled her" items={prospect.brief.whyPulled} />
              <BriefSection icon={AlertTriangle} title="Pain points to lead with" items={prospect.brief.painPoints} />
              <BriefSection icon={MessageCircle} title="Talking points" items={prospect.brief.talkingPoints} />
              <Card>
                <div className="mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold">Objection prep</h2>
                </div>
                <div className="space-y-3">
                  {prospect.brief.objections.map((item) => (
                    <details key={item.objection} className="rounded-md border border-borderSubtle bg-background/40 p-3">
                      <summary className="cursor-pointer text-sm font-medium">{item.objection}</summary>
                      <p className="mt-3 text-sm leading-6 text-textSecondary">{item.response}</p>
                    </details>
                  ))}
                </div>
              </Card>
              <Card>
                <h2 className="text-lg font-semibold">Citations</h2>
                <div className="mt-3 space-y-2">
                  {prospect.brief.citations.map((citation) => (
                    <a key={citation.label} href={citation.url} target="_blank" className="block text-sm text-primary hover:text-primaryHover">
                      {citation.label}
                    </a>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
        <Card className="sticky top-[88px] h-fit">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI drafted</p>
              <h2 className="mt-1 text-xl font-semibold">Outreach</h2>
            </div>
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div className="mb-4 grid grid-cols-3 rounded-md border border-borderSubtle bg-background/50 p-1">
            {(["Email", "LinkedIn", "Call Script"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={cx("rounded px-2 py-2 text-xs font-medium transition", tab === item ? "bg-primary text-background" : "text-textSecondary hover:text-textPrimary")}
              >
                {item}
              </button>
            ))}
          </div>
          {loading ? <SkeletonDraft /> : <DraftPanel prospect={prospect} rep={rep} tab={tab} showToast={showToast} />}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
            <Button icon={Sparkles} onClick={() => setVariant((item) => item + 1)}>Regenerate</Button>
            <Button icon={ChevronDown}>Edit angle</Button>
            <Button variant="primary" icon={Send} onClick={() => showToast("Email sent via HubSpot")}>Send via HubSpot</Button>
          </div>
        </Card>
      </div>
      <div className="sticky bottom-3 z-20 mt-5 rounded-md border border-border bg-surface/95 p-3 backdrop-blur">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">Regenerate angle: peer reference</Badge>
            <Badge tone="success">Sounds like Uproar voice</Badge>
          </div>
          <Button icon={Check} onClick={() => showToast("Activity logged")}>Log Activity</Button>
        </div>
      </div>
    </section>
  );
}

function BriefSection({ icon: Icon, title, items }: { icon: typeof Target; title: string; items: string[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-6 text-textSecondary">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DraftPanel({ prospect, rep, tab, showToast }: { prospect: Prospect; rep: Rep; tab: "Email" | "LinkedIn" | "Call Script"; showToast: (message: string) => void }) {
  if (tab === "Email") {
    return (
      <div className="space-y-3">
        <ReadOnlyLine label="From" value={`${rep.name} <rep@uproarpartners.com>`} />
        <ReadOnlyLine label="To" value={`${prospect.name.toLowerCase().replaceAll(" ", ".")}@${prospect.company.toLowerCase().replaceAll(" ", "")}.com`} />
        <label className="block text-xs font-medium text-textMuted">Subject</label>
        <input className="w-full rounded-md border border-borderSubtle bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary" value={prospect.drafts.email.subject} readOnly />
        <textarea className="min-h-[260px] w-full resize-none rounded-md border border-borderSubtle bg-background/60 px-3 py-3 text-sm leading-6 outline-none focus:border-primary" value={prospect.drafts.email.body} readOnly />
        <Badge tone="success">Sounds like Uproar voice</Badge>
      </div>
    );
  }
  if (tab === "LinkedIn") {
    return (
      <div className="space-y-4">
        <TextBlock title="Connection request" body={prospect.drafts.linkedin.connectMessage} />
        <TextBlock title="Follow-up after acceptance" body={prospect.drafts.linkedin.followUpMessage} />
        <Button variant="primary" icon={Send} onClick={() => showToast("Sent via HeyReach")}>Send via HeyReach</Button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <TextBlock title="Opener" body={prospect.drafts.callScript.opener} />
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-textMuted">Discovery questions</p>
        <ul className="space-y-2">
          {prospect.drafts.callScript.discovery.map((item) => (
            <li key={item} className="rounded-md border border-borderSubtle bg-background/50 p-3 text-sm text-textSecondary">{item}</li>
          ))}
        </ul>
      </div>
      <TextBlock title="Close ask" body={prospect.drafts.callScript.close} />
      <Button icon={Phone} onClick={() => showToast("Call marked")}>Mark called</Button>
    </div>
  );
}

function ReadOnlyLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-borderSubtle bg-background/50 px-3 py-2 text-sm">
      <span className="text-textMuted">{label}: </span>
      <span>{value}</span>
    </div>
  );
}

function TextBlock({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-textMuted">{title}</p>
      <div className="whitespace-pre-wrap rounded-md border border-borderSubtle bg-background/50 p-3 text-sm leading-6 text-textSecondary">{body}</div>
    </div>
  );
}

function SequenceScreen({ client, openStep }: { client: Client; openStep: (step: SequenceStep) => void }) {
  const data = sequences[client.id] ?? sequences["acme-saas"];
  const mix = [
    { name: "Email", value: 4, color: "#b8a569" },
    { name: "Call", value: 3, color: "#8c8061" },
    { name: "LinkedIn", value: 3, color: "#5e6675" },
  ];
  return (
    <section>
      <PageHeader
        eyebrow="Sequence skeleton"
        title={`${client.name}: VP Engineering Outbound`}
        subtitle="Uproar's master playbook becomes a client-specific sequence with inherited SOP structure and tailored meat on the bones."
        action={<div className="flex gap-2"><Button>Duplicate</Button><Button variant="primary">Edit sequence</Button></div>}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="relative space-y-3 before:absolute before:left-7 before:top-4 before:h-[calc(100%-32px)] before:w-px before:bg-borderSubtle">
          {data.map((step, index) => {
            const Icon = channelIcons[step.channel];
            return (
              <button
                key={`${step.day}-${step.title}`}
                onClick={() => openStep(step)}
                className="relative grid w-full gap-3 rounded-md border border-border bg-surface p-4 text-left transition hover:border-primary/45 hover:bg-surfaceElevated md:grid-cols-[72px_1fr_auto]"
              >
                <div className="z-10 flex h-14 w-14 items-center justify-center rounded-full border border-primary/35 bg-background text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{step.day}</p>
                  <h2 className="mt-1 font-semibold">{step.title}</h2>
                  <p className="mt-1 text-sm text-textSecondary">Step {index + 1} inherits from Uproar's V1 Outbound Playbook.</p>
                </div>
                <div className="flex items-center gap-2 md:justify-end">
                  <Badge tone={step.status === "Active" ? "success" : step.status === "Drafted" ? "warning" : "neutral"}>{step.status}</Badge>
                  <Badge tone="primary">{step.performance}</Badge>
                </div>
              </button>
            );
          })}
        </div>
        <Card className="sticky top-[88px] h-fit">
          <h2 className="text-lg font-semibold">Sequence metadata</h2>
          <PieVisual data={mix} />
          <div className="space-y-3 text-sm">
            {[
              ["Channels mix", "4 emails, 3 calls, 3 LinkedIns"],
              ["Total duration", "18 days"],
              ["Prospects in flight", "47"],
              ["Average completion", "8.2 / 10 steps"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-border pb-2 last:border-0">
                <span className="text-textMuted">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

function AnalyticsScreen({ clients: visibleClients, showToast }: { clients: Client[]; showToast: (message: string) => void }) {
  const analyticsBars = visibleClients.map((client) => ({
    name: client.name.replace(" ", "\n"),
    convert: Math.round(client.metrics.convertRate * 1000) / 10,
  }));
  return (
    <section>
      <PageHeader
        eyebrow="Analytics"
        title="Outbound performance"
        subtitle="Activity, conversion, and client-level performance across the Uproar portfolio."
        action={<Button icon={Download} onClick={() => showToast("Export queued")}>CSV Export</Button>}
      />
      <Card className="mb-4">
        <div className="grid gap-3 md:grid-cols-4">
          {["Last 30 days", "All clients", "All reps", "Email, Call, LinkedIn"].map((filter) => (
            <div key={filter} className="rounded-md border border-borderSubtle bg-background/50 px-3 py-2 text-sm text-textSecondary">{filter}</div>
          ))}
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total touches" value={visibleClients.reduce((sum, item) => sum + item.metrics.touchesWeek, 0).toString()} subtext="selected period" icon={Zap} />
        <Metric label="Connect rate" value="39.8%" subtext="touches to conversations" icon={Phone} positive />
        <Metric label="Convert rate" value="21.3%" subtext="conversations to meetings" icon={Target} positive />
        <Metric label="Meetings booked" value={visibleClients.reduce((sum, item) => sum + item.metrics.meetingsBookedWeek, 0).toString()} subtext="+3 week over week" icon={CalendarDays} positive />
      </div>
      <Card className="mt-4 h-[360px]">
        <h2 className="text-lg font-semibold">Activity breakdown</h2>
        <StackedBars data={portfolioActivity.slice(8)} />
      </Card>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card className="h-[300px]">
          <h2 className="text-lg font-semibold">Connect rate trend</h2>
          <TrendChart data={portfolioActivity.map((item, index) => 32 + Math.sin(index / 3) * 4 + index / 3)} baseline={40} />
        </Card>
        <Card className="h-[300px]">
          <h2 className="text-lg font-semibold">Convert rate by client</h2>
          <HorizontalBars data={analyticsBars} />
        </Card>
      </div>
    </section>
  );
}

function KnowledgeBaseScreen({ showToast, navigate }: { showToast: (message: string) => void; navigate: (path: string) => void }) {
  const [tab, setTab] = useState("master");
  const activeClient = clients.find((client) => client.id === tab);
  return (
    <section>
      <PageHeader
        eyebrow="Knowledge base"
        title="Uproar Master Playbook"
        subtitle="SOPs, frameworks, ICP archetypes, voice guidance, and client-specific overlays."
        action={<Button variant="primary" icon={Check} onClick={() => showToast("Knowledge added")}>Add to KB</Button>}
      />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 thin-scrollbar">
        {[{ id: "master", name: "Uproar Master Playbook" }, ...clients.map((client) => ({ id: client.id, name: client.name }))].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={cx("shrink-0 rounded-md border px-3 py-2 text-sm", tab === item.id ? "border-primary bg-[rgba(184,165,105,0.12)] text-primary" : "border-borderSubtle text-textSecondary")}
          >
            {item.name}
          </button>
        ))}
      </div>
      {tab === "master" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <KbSection title="Sales Frameworks" items={["BANT qualification with executive proof", "Champion identification and mutual-action mapping", "MEDDPICC enrichment for qualified handoff"]} />
          <KbSection title="ICP Archetypes" items={["Post-Series-B SaaS", "Bootstrapped to Series A", "AI-native infrastructure startups", "Manufacturing ops leaders under supplier pressure"]} />
          <KbSection title="Skeleton Sequences" items={["V1 Outbound Playbook", "Founder Re-Engagement", "Champion Nurture"]} action={() => navigate("/clients/acme-saas/sequence")} />
          <KbSection title="Voice & Tone Guidelines" items={["Plainspoken and specific beats clever", "No fake familiarity", "Lead with observed signal, then offer peer context"]} />
        </div>
      ) : (
        activeClient && (
          <div className="grid gap-4 lg:grid-cols-2">
            <KbSection title="ICP" items={[activeClient.kb.icp]} />
            <KbSection title="USP & Differentiation" items={[activeClient.kb.usp]} />
            <KbSection title="Competitors" items={activeClient.kb.competitors.map((item) => `${item}: track against positioning and proof gaps.`)} />
            <KbSection title="Voice Samples" items={["founder_email_001.txt", "founder_email_002.txt", "ae_call_notes_042.txt"]} />
            <KbSection title="Success Criteria" items={[activeClient.kb.successCriteria]} />
          </div>
        )
      )}
    </section>
  );
}

function KbSection({ title, items, action }: { title: string; items: string[]; action?: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Card>
      <button className="flex w-full items-center justify-between text-left" onClick={() => setOpen(!open)}>
        <h2 className="text-lg font-semibold">{title}</h2>
        <ChevronDown className={cx("h-4 w-4 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item} className="rounded-md border border-borderSubtle bg-background/40 p-3 text-sm leading-6 text-textSecondary">{item}</div>
          ))}
          {action && <Button icon={ArrowRight} onClick={action}>View sequence</Button>}
        </div>
      )}
    </Card>
  );
}

function OnboardingScreen({ navigate }: { navigate: (path: string) => void }) {
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(0);
  const steps = ["Client Basics", "ICP & Personas", "USP & Competitors", "Provisioning"];

  useEffect(() => {
    if (step !== 4) return;
    setDone(0);
    const timers = [1, 2, 3, 4].map((item) => window.setTimeout(() => setDone(item), item * 900));
    return () => timers.forEach(window.clearTimeout);
  }, [step]);

  return (
    <section className="mx-auto max-w-3xl">
      <PageHeader eyebrow="New tenant" title="Onboard a client" subtitle="Jotform-style intake becomes a provisioned Growth Engine tenant." />
      <Card>
        <div className="mb-7 grid grid-cols-4 gap-2">
          {steps.map((label, index) => (
            <div key={label} className="min-w-0">
              <div className={cx("h-1 rounded-full", index + 1 <= step ? "bg-primary" : "bg-borderSubtle")} />
              <p className={cx("mt-2 truncate text-xs", index + 1 === step ? "text-primary" : "text-textMuted")}>{label}</p>
            </div>
          ))}
        </div>
        {step === 1 && <FormGrid fields={["Client company name", "Industry", "Company size", "Website URL", "HubSpot admin email", "HubSpot tier"]} />}
        {step === 2 && <FormGrid fields={["Target ICP titles", "Target company size", "Target geographies", "Buyer pain points", "Trigger signals to watch"]} textarea />}
        {step === 3 && <FormGrid fields={["Client USP", "Top 5 competitors", "Voice and tone notes", "Upload outreach samples"]} textarea />}
        {step === 4 && (
          <div className="py-4">
            <h2 className="text-2xl font-semibold">Adding Acme SaaS to the Uproar Growth Engine...</h2>
            <div className="mt-6 space-y-3">
              {[
                "Provisioning tenant in Uproar workspace",
                "Ingesting Uproar SOPs and frameworks into client KB",
                "Generating skeleton sequence from playbook",
                "Tuning voice model on uploaded samples",
              ].map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-md border border-borderSubtle bg-background/50 p-3">
                  <span className={cx("flex h-6 w-6 items-center justify-center rounded-full border", done > index ? "border-success bg-success text-background" : "animate-pulse border-primary text-primary")}>
                    {done > index ? <Check className="h-4 w-4" /> : index + 1}
                  </span>
                  <span className={done > index ? "text-textPrimary" : "text-textSecondary"}>{item}</span>
                </div>
              ))}
            </div>
            {done === 4 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 rounded-md border border-primary/35 bg-[rgba(184,165,105,0.12)] p-4">
                <p className="font-medium text-primary">Done. Acme SaaS is live in the engine.</p>
                <div className="mt-4">
                  <Button variant="primary" icon={ArrowRight} onClick={() => navigate("/clients/acme-saas")}>View Acme SaaS</Button>
                </div>
              </motion.div>
            )}
          </div>
        )}
        {step < 4 && (
          <div className="mt-6 flex justify-end">
            <Button variant="primary" icon={ArrowRight} onClick={() => setStep(step + 1)}>{step === 3 ? "Provision tenant" : "Next"}</Button>
          </div>
        )}
      </Card>
    </section>
  );
}

function FormGrid({ fields, textarea }: { fields: string[]; textarea?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field, index) => (
        <label key={field} className={cx("block", textarea && index === 0 && "sm:col-span-2", field.includes("pain") || field.includes("USP") || field.includes("Voice") ? "sm:col-span-2" : "")}>
          <span className="mb-2 block text-sm font-medium text-textSecondary">{field}</span>
          {field.includes("pain") || field.includes("USP") || field.includes("Voice") ? (
            <textarea className="min-h-28 w-full rounded-md border border-borderSubtle bg-background/60 px-3 py-2 outline-none focus:border-primary" defaultValue={field.includes("USP") ? "Developer velocity platform that cuts deploy time 60% without sacrificing test coverage." : ""} />
          ) : (
            <input className="w-full rounded-md border border-borderSubtle bg-background/60 px-3 py-2 outline-none focus:border-primary" defaultValue={index === 0 ? "Acme SaaS" : ""} />
          )}
        </label>
      ))}
    </div>
  );
}

function SequenceModal({ step, onClose }: { step: SequenceStep | null; onClose: () => void }) {
  if (!step) return null;
  return (
    <Modal onClose={onClose}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{step.day}</p>
          <h2 className="mt-1 text-2xl font-semibold">{step.title}</h2>
        </div>
        <Button variant="ghost" onClick={onClose}>Close</Button>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="primary">Uproar SOP boilerplate</Badge>
        <Badge>Client customization</Badge>
      </div>
      <div className="whitespace-pre-wrap rounded-md border border-borderSubtle bg-background/60 p-4 text-sm leading-7">
        {renderTemplate(step.template)}
      </div>
      <p className="mt-4 text-sm text-textMuted">This step inherits from Uproar's V1 Outbound Playbook and is customized for the active client tenant.</p>
    </Modal>
  );
}

function renderTemplate(template: string) {
  const pieces = template.split(/(<uproar>|<\/uproar>|<client>|<\/client>)/g);
  let mode: "uproar" | "client" | null = null;
  return pieces.map((piece, index) => {
    if (piece === "<uproar>") {
      mode = "uproar";
      return null;
    }
    if (piece === "<client>") {
      mode = "client";
      return null;
    }
    if (piece === "</uproar>" || piece === "</client>") {
      mode = null;
      return null;
    }
    if (!piece) return null;
    return (
      <span
        key={`${piece}-${index}`}
        className={cx(
          mode === "uproar" && "rounded bg-[rgba(184,165,105,0.16)] px-1 text-primary",
          mode === "client" && "rounded bg-[rgba(232,220,190,0.18)] px-1 text-[#e8dcbe]",
        )}
      >
        {piece}
      </span>
    );
  });
}

function ActivityModal({ activity: item, onClose }: { activity: (typeof activity)[number] | null; onClose: () => void }) {
  if (!item) return null;
  return (
    <Modal onClose={onClose}>
      <div className="flex items-start gap-4">
        <img className="h-11 w-11 rounded-full" src={avatar(item.rep)} alt="" />
        <div>
          <h2 className="text-xl font-semibold">Activity detail</h2>
          <p className="mt-2 text-sm leading-6 text-textSecondary">
            {item.rep} {item.action} {item.prospect}. The engine tagged this activity to the active tenant,
            sequence, and prospect record for manager review.
          </p>
          <div className="mt-4 flex gap-2">
            <Badge tone={item.needsResponse ? "danger" : "primary"}>{item.needsResponse ? "Needs response" : "Logged"}</Badge>
            <Badge>{item.time}</Badge>
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-h-[86vh] w-full max-w-2xl overflow-auto rounded-md border border-border bg-surface p-5 shadow-2xl thin-scrollbar"
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </motion.div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-5 right-5 z-[60] rounded-md border border-primary/35 bg-surface px-4 py-3 text-sm text-textPrimary shadow-2xl"
        >
          <span className="mr-2 text-success">✓</span>
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SkeletonBrief() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4].map((item) => (
        <Card key={item}>
          <div className="h-5 w-44 animate-pulse rounded bg-surfaceElevated" />
          <div className="mt-5 space-y-3">
            <div className="h-4 animate-pulse rounded bg-surfaceElevated" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-surfaceElevated" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-surfaceElevated" />
          </div>
        </Card>
      ))}
    </div>
  );
}

function SkeletonDraft() {
  return (
    <div className="space-y-3">
      <div className="h-9 animate-pulse rounded bg-surfaceElevated" />
      <div className="h-9 animate-pulse rounded bg-surfaceElevated" />
      <div className="h-64 animate-pulse rounded bg-surfaceElevated" />
    </div>
  );
}

function ActivityAreaChart({ data }: { data: typeof portfolioActivity }) {
  const totals = data.map((item) => item.email + item.call + item.linkedin);
  const max = Math.max(...totals);
  const width = 900;
  const height = 230;
  const points = totals.map((value, index) => {
    const x = (index / (totals.length - 1)) * width;
    const y = height - (value / max) * (height - 24) + 8;
    return `${x},${y}`;
  });
  const area = `0,${height} ${points.join(" ")} ${width},${height}`;

  return (
    <div className="h-[82%] w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full overflow-visible" role="img" aria-label="Portfolio activity chart">
        {[0, 1, 2, 3].map((line) => (
          <line key={line} x1="0" x2={width} y1={(height / 4) * line + 8} y2={(height / 4) * line + 8} stroke="#1f242e" />
        ))}
        <polygon points={area} fill="rgba(184,165,105,0.18)" />
        <polyline points={points.join(" ")} fill="none" stroke="#b8a569" strokeWidth="3" />
        {data.filter((_, index) => index % 5 === 0).map((item, index) => (
          <text key={item.day} x={index * 5 * (width / (data.length - 1))} y={height + 18} fill="#6b6760" fontSize="13">
            {item.day}
          </text>
        ))}
      </svg>
      <ChartLegend items={[["Email", "#b8a569"], ["Call", "#8c8061"], ["LinkedIn", "#5e6675"]]} />
    </div>
  );
}

function SparkChart({ data }: { data: number[] }) {
  const width = 140;
  const height = 48;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / Math.max(max - min, 1)) * (height - 8) - 4;
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" role="img" aria-label="Seven day sparkline">
      <polyline points={points.join(" ")} fill="none" stroke="#b8a569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PieVisual({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let offset = 25;
  return (
    <div className="mt-4 grid items-center gap-4 sm:grid-cols-[150px_1fr]">
      <svg viewBox="0 0 120 120" className="mx-auto h-36 w-36 rotate-[-90deg]" role="img" aria-label="Channel mix">
        {data.map((item) => {
          const dash = (item.value / total) * 100;
          const circle = (
            <circle
              key={item.name}
              cx="60"
              cy="60"
              r="44"
              fill="none"
              stroke={item.color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeDashoffset={-offset}
              pathLength="100"
            />
          );
          offset += dash;
          return circle;
        })}
        <circle cx="60" cy="60" r="28" fill="#13171f" />
      </svg>
      <ChartLegend items={data.map((item) => [item.name, item.color])} />
    </div>
  );
}

function StackedBars({ data }: { data: typeof portfolioActivity }) {
  const max = Math.max(...data.map((item) => item.email + item.call + item.linkedin));
  return (
    <div className="mt-5 flex h-[80%] items-end gap-2">
      {data.map((item) => {
        const total = item.email + item.call + item.linkedin;
        return (
          <div key={item.day} className="flex h-full flex-1 flex-col justify-end gap-px" title={`Day ${item.day}: ${total} touches`}>
            <div style={{ height: `${(item.linkedin / max) * 100}%` }} className="min-h-1 rounded-t bg-[#5e6675]" />
            <div style={{ height: `${(item.call / max) * 100}%` }} className="min-h-1 bg-[#8c8061]" />
            <div style={{ height: `${(item.email / max) * 100}%` }} className="min-h-1 rounded-b bg-primary" />
          </div>
        );
      })}
    </div>
  );
}

function TrendChart({ data, baseline }: { data: number[]; baseline: number }) {
  const width = 760;
  const height = 210;
  const min = 25;
  const max = 48;
  const toPoint = (value: number, index: number) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / (max - min)) * (height - 18) + 4;
    return `${x},${y}`;
  };
  const baselineY = height - ((baseline - min) / (max - min)) * (height - 18) + 4;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-[82%] w-full" role="img" aria-label="Connect rate trend">
      {[0, 1, 2, 3].map((line) => (
        <line key={line} x1="0" x2={width} y1={(height / 4) * line + 8} y2={(height / 4) * line + 8} stroke="#1f242e" />
      ))}
      <line x1="0" x2={width} y1={baselineY} y2={baselineY} stroke="#6b6760" strokeDasharray="8 8" />
      <polyline points={data.map(toPoint).join(" ")} fill="none" stroke="#b8a569" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HorizontalBars({ data }: { data: { name: string; convert: number }[] }) {
  const max = Math.max(...data.map((item) => item.convert));
  return (
    <div className="mt-8 space-y-5">
      {data.map((item) => (
        <div key={item.name} className="grid items-center gap-3 sm:grid-cols-[120px_1fr_52px]">
          <span className="text-sm text-textSecondary">{item.name.replace("\n", " ")}</span>
          <div className="h-9 rounded-md border border-borderSubtle bg-background/60 p-1">
            <div className="h-full rounded bg-primary" style={{ width: `${(item.convert / max) * 100}%` }} />
          </div>
          <span className="text-sm font-medium">{item.convert}%</span>
        </div>
      ))}
    </div>
  );
}

function ChartLegend({ items }: { items: string[][] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-3 text-xs text-textMuted">
      {items.map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-border pt-6 text-center text-xs text-textMuted">
      Built by <a className="hover:text-textSecondary" href="https://aptai.systems" target="_blank">AptAI Systems</a>
    </footer>
  );
}

function LogoMark({ label }: { label: string }) {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-md border border-primary/30 bg-[rgba(184,165,105,0.12)] text-sm font-semibold text-primary">
      {label.split(" ").map((word) => word[0]).join("").slice(0, 2)}
    </div>
  );
}

function HealthBadge({ health }: { health: Health }) {
  return <Badge tone={health === "green" ? "success" : health === "yellow" ? "warning" : "danger"}>{healthCopy[health]}</Badge>;
}

function StatusDot({ health }: { health: Health }) {
  return <span className={cx("h-2 w-2 rounded-full", health === "green" && "bg-success", health === "yellow" && "bg-warning", health === "red" && "bg-danger")} />;
}

function sparkline(offset: number) {
  return Array.from({ length: 7 }, (_, index) => ({ v: 20 + ((index + 1) * (offset + 5)) % 35 }));
}
