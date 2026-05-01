import React, { useState, useMemo } from 'react';
import { useTakeaways } from './src/context/TakeawaysContext.jsx';

const pathsDef = {
  L_L: { pts: [{ x: 200, y: 820 }, { x: 100, y: 550 }, { x: 300, y: 350 }, { x: 200, y: 120 }], color: 'rgba(192, 132, 252, 0.4)' },
  L_M: { pts: [{ x: 200, y: 820 }, { x: 350, y: 550 }, { x: 450, y: 350 }, { x: 600, y: 120 }], color: 'rgba(192, 132, 252, 0.4)' },
  L_R: { pts: [{ x: 200, y: 820 }, { x: 400, y: 600 }, { x: 800, y: 300 }, { x: 1000, y: 120 }], color: 'rgba(192, 132, 252, 0.4)' },
  M_M: { pts: [{ x: 600, y: 820 }, { x: 500, y: 550 }, { x: 700, y: 350 }, { x: 600, y: 120 }], color: 'rgba(96, 165, 250, 0.4)' },
  M_L: { pts: [{ x: 600, y: 820 }, { x: 450, y: 550 }, { x: 350, y: 350 }, { x: 200, y: 120 }], color: 'rgba(96, 165, 250, 0.4)' },
  M_R: { pts: [{ x: 600, y: 820 }, { x: 750, y: 550 }, { x: 850, y: 350 }, { x: 1000, y: 120 }], color: 'rgba(96, 165, 250, 0.4)' },
  R_R: { pts: [{ x: 1000, y: 820 }, { x: 1100, y: 550 }, { x: 900, y: 350 }, { x: 1000, y: 120 }], color: 'rgba(52, 211, 153, 0.4)' },
  R_M: { pts: [{ x: 1000, y: 820 }, { x: 850, y: 550 }, { x: 750, y: 350 }, { x: 600, y: 120 }], color: 'rgba(52, 211, 153, 0.4)' },
};

function getPointOnCurve(t, pts) {
  const [p0, p1, p2, p3] = pts;
  const cx = 3 * (p1.x - p0.x);
  const bx = 3 * (p2.x - p1.x) - cx;
  const ax = p3.x - p0.x - cx - bx;
  const cy = 3 * (p1.y - p0.y);
  const by = 3 * (p2.y - p1.y) - cy;
  const ay = p3.y - p0.y - cy - by;
  const x = ax * t ** 3 + bx * t ** 2 + cx * t + p0.x;
  const y = ay * t ** 3 + by * t ** 2 + cy * t + p0.y;
  return { x, y };
}

/** Bottom axis (theory / starting territory column). */
const TERRITORY_FROM = {
  L: 'Critical & Reflective',
  M: 'Generative & Algorithmic',
  R: 'Public Engagement & RtD',
};

/** Top axis (practice / destination column). */
const TERRITORY_TO = {
  L: 'Design Thinking',
  M: 'Human Agency',
  R: 'Social Computing',
};

/** What the artifact is as a bibliographic type. */
export const RESOURCE_TYPE_LABELS = {
  journal: 'Journal article',
  conference: 'Conference paper',
  conference_extended: 'Conference extended abstract',
  book: 'Book',
  book_chapter: 'Book chapter',
  workshop: 'Workshop paper',
  preprint: 'Preprint',
  review_journal: 'Journal review (scoping / systematic)',
  grey_literature: 'Industry / grey literature',
};

/** How the item functions in your knowledge base. */
export const KNOWLEDGE_ROLE_LABELS = {
  foundational: 'Foundational reference',
  reference_case: 'Reference case (empirical / situated)',
  methods: 'Methods / methodology',
  position: 'Position / discourse',
};

function getTrajectory(pathKey) {
  const parts = String(pathKey).split('_');
  if (parts.length !== 2) return null;
  const [fromKey, toKey] = parts;
  if (!TERRITORY_FROM[fromKey] || !TERRITORY_TO[toKey]) return null;
  return {
    fromKey,
    toKey,
    fromLabel: TERRITORY_FROM[fromKey],
    toLabel: TERRITORY_TO[toKey],
  };
}

/** Per-node: venue type + role in your literature map (defaults applied in useMemo if missing). */
const NODE_CLASSIFICATION = {
  n_shneiderman: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_agre: { resourceType: 'book', knowledgeRole: 'foundational' },
  n1: { resourceType: 'conference', knowledgeRole: 'foundational' },
  n5: { resourceType: 'conference', knowledgeRole: 'foundational' },
  n_bandura: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n2: { resourceType: 'workshop', knowledgeRole: 'foundational' },
  n_natale: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_ratto: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_dunne: { resourceType: 'book', knowledgeRole: 'foundational' },
  n_plantin: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_weisz: { resourceType: 'conference', knowledgeRole: 'foundational' },
  n_zimmerman: { resourceType: 'conference', knowledgeRole: 'methods' },
  n_maxim: { resourceType: 'review_journal', knowledgeRole: 'foundational' },
  n_ye: { resourceType: 'preprint', knowledgeRole: 'foundational' },
  n_tei: { resourceType: 'book_chapter', knowledgeRole: 'foundational' },
  n3: { resourceType: 'conference', knowledgeRole: 'foundational' },
  n14: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_wen: { resourceType: 'journal', knowledgeRole: 'reference_case' },
  n_jakesch: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n4: { resourceType: 'journal', knowledgeRole: 'reference_case' },
  n8: { resourceType: 'conference', knowledgeRole: 'foundational' },
  n_cao: { resourceType: 'journal', knowledgeRole: 'reference_case' },
  n7: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n_algomirror: { resourceType: 'workshop', knowledgeRole: 'reference_case' },
  n9: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n11: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n12: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n_ding: { resourceType: 'journal', knowledgeRole: 'reference_case' },
  n_moon: { resourceType: 'journal', knowledgeRole: 'reference_case' },
  n_kaji: { resourceType: 'conference_extended', knowledgeRole: 'reference_case' },
  n13: { resourceType: 'conference_extended', knowledgeRole: 'methods' },
  n6: { resourceType: 'conference', knowledgeRole: 'reference_case' },
  n_wu_web3: { resourceType: 'conference_extended', knowledgeRole: 'reference_case' },
  n_hancock_amc: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_perez_sg_ai: { resourceType: 'journal', knowledgeRole: 'foundational' },
  n_dhillon_scaffold: { resourceType: 'conference', knowledgeRole: 'reference_case' },
};

export function enrichLiteratureNode(n) {
  return {
    ...n,
    ...(NODE_CLASSIFICATION[n.id] || { resourceType: 'conference', knowledgeRole: 'reference_case' }),
    trajectory: getTrajectory(n.pathKey),
  };
}

function pillClass(kind) {
  if (kind === 'theme') return 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-100';
  if (kind === 'type') return 'bg-sky-50 text-sky-900 ring-1 ring-sky-100';
  if (kind === 'role') return 'bg-amber-50 text-amber-900 ring-1 ring-amber-100';
  return 'bg-slate-100 text-slate-700';
}

/** 阅读列表中有、但本 territory 图上仍没有对应节点的文献（当前已全部上图则为空）。 */
export const READING_LIST_NOT_ON_MAP = [];

export const LITERATURE_RAW_LIST = [
      {
        id: 'n_shneiderman',
        pathKey: 'M_M',
        t: 0.04,
        title: 'Human-Centered AI (2020)',
        descEn: 'Framework for reliable, safe, and trustworthy human-centered AI systems.',
        takeawayHint: 'Use as a normative lens when you prototype AI features: safety and human control should be explicit design targets, not afterthoughts.',
        citation:
          'Shneiderman, B. (2020). Human-centered artificial intelligence: Reliable, safe & trustworthy. International Journal of Human–Computer Interaction, 36(6), 495–504.',
        dois: ['https://doi.org/10.1080/10447318.2020.1741118'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_agre',
        pathKey: 'R_M',
        t: 0.06,
        title: 'Computing as Social Practice (1997)',
        descEn: 'Argues computation should be understood as embedded in social practice, not as disembodied formalism.',
        takeawayHint: 'Pairs well with critical/reflective tracks: “what social practice does this interface reproduce?”',
        citation: 'Agre, P. E. (1997). Computation and human experience. Cambridge University Press. (See also Agre’s work on computing as social practice.)',
        dois: ['https://doi.org/10.1145/270894.270910'],
        onReadingList: false,
        color: '#34d399',
        align: 'start',
      },
      {
        id: 'n_wu_web3',
        pathKey: 'R_M',
        t: 0.52,
        title: 'Web3 Participatory Art (2025)',
        descEn: 'CHI extended abstract on rethinking participatory art under decentralization in Web3.',
        takeawayHint: 'Use for public-engagement / RtD threads that bridge blockchain ideals with situated participation.',
        citation:
          'Wu, H., Lin, L., Abdallah, M., & Cai, W. (2025). Rethinking participatory art under decentralization in Web3. In CHI ’25 Extended Abstracts. ACM.',
        dois: ['https://doi.org/10.1145/3706599.3720110'],
        onReadingList: true,
        color: '#34d399',
        align: 'start',
      },
      {
        id: 'n1',
        pathKey: 'L_L',
        t: 0.1,
        title: 'Reflective Design (2005)',
        descEn: 'Design that creates productive seams and prompts reflection rather than seamless “magic.”',
        takeawayHint: 'When building AI UX, ask whether friction is intentional and generative, or merely confusing.',
        citation:
          'Sengers, P., Boehner, K., David, S., & Kaye, J. (2005). Reflective design. In Proceedings of CC ’05 (pp. 49–58). ACM.',
        dois: ['https://doi.org/10.1145/1094562.1094569'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n5',
        pathKey: 'M_M',
        t: 0.1,
        title: 'AI Literacy (2020)',
        descEn: 'Defines AI literacy competencies and implications for public empowerment and design.',
        takeawayHint: 'Map which literacy moves your study supports (understand, evaluate, create, govern).',
        citation: 'Long, D., & Magerko, B. (2020). What is AI literacy? Competencies and design considerations. In Proceedings of CHI ’20 (pp. 1–16). ACM.',
        dois: ['https://doi.org/10.1145/3313831.3376727'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_bandura',
        pathKey: 'L_M',
        t: 0.15,
        title: 'Social Cognitive Theory (2001)',
        descEn: 'Agentic perspective on how people self-regulate, learn, and act within social contexts.',
        takeawayHint: 'Useful for self-efficacy and conversational-AI studies: tie UI cues to perceived mastery and agency.',
        citation: 'Bandura, A. (2001). Social cognitive theory: An agentic perspective. Annual Review of Psychology, 52(1), 1–26.',
        dois: ['https://doi.org/10.1146/annurev.psych.52.1.1'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n2',
        pathKey: 'R_R',
        t: 0.15,
        title: 'Social Mirrors (2004)',
        descEn: 'Visualizes vocal social signals to surface group dynamics (“social mirroring”).',
        takeawayHint: 'Connects algorithmic/social sensing to legible feedback—relevant if you mirror user or model behavior.',
        citation:
          'Karahalios, K., & collaborators (2004–2011). “Social mirrors” line of work on conversation feedback and visualization (see related CHI / dissertation literature; verify exact entry for your bibliography).',
        dois: [],
        onReadingList: false,
        color: '#34d399',
        align: 'start',
      },
      {
        id: 'n_natale',
        pathKey: 'M_M',
        t: 0.2,
        title: 'Software is Narrative (2019)',
        descEn: 'Uses ELIZA’s biography to show how AI is narrated and anthropomorphized in culture.',
        takeawayHint: 'Treat “the story of the model” as part of the interface: narrative shapes trust and blame.',
        citation:
          'Natale, S. (2019). If software is narrative: Joseph Weizenbaum, artificial intelligence and the biographies of ELIZA. New Media & Society, 21(3), 712–728.',
        dois: ['https://doi.org/10.1177/1461444818804980'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_hancock_amc',
        pathKey: 'M_M',
        t: 0.38,
        title: 'AI-Mediated Communication (2020)',
        descEn: 'Defines AI-mediated communication and lays out a research agenda with ethical stakes.',
        takeawayHint: 'Anchor for how “AI in the loop” changes interpersonal meaning, coordination, and accountability.',
        citation:
          'Hancock, J. T., Naaman, M., & Levy, K. (2020). AI-mediated communication: Definition, research agenda, and ethical considerations. Journal of Computer-Mediated Communication, 25(1), 89–100.',
        dois: ['https://doi.org/10.1093/jcmc/zmz022'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_ratto',
        pathKey: 'L_R',
        t: 0.22,
        title: 'Critical Making (2011)',
        descEn: 'Links conceptual critique with hands-on making to study materiality and knowledge production.',
        takeawayHint: 'Good justification for prototypes-as-argument: your artifact is also an epistemic instrument.',
        citation: 'Ratto, M. (2011). Critical making: Conceptual and material studies in technology and social life. The Information Society, 27(4), 252–260.',
        dois: ['https://doi.org/10.1080/01972243.2011.583819'],
        onReadingList: false,
        color: '#c084fc',
        align: 'start',
      },
      {
        id: 'n_dunne',
        pathKey: 'L_L',
        t: 0.25,
        title: 'Speculative Everything (2013)',
        descEn: 'Foundational speculative and critical design through fictional worlds and artifacts.',
        takeawayHint: 'Use to frame “what if” probes that question norms rather than only optimize usability.',
        citation: 'Dunne, A., & Raby, F. (2013). Speculative everything: Design, fiction, and social dreaming. MIT Press.',
        dois: [],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n_plantin',
        pathKey: 'M_R',
        t: 0.35,
        title: 'WeChat as Infrastructure (2019)',
        descEn: 'Analyzes how Chinese platforms become infrastructure and how techno-nationalism shapes them.',
        takeawayHint: 'Platform “super-apps” are governance layers, not neutral channels.',
        citation:
          'Plantin, J.-C., & de Seta, G. (2019). WeChat as infrastructure: The techno-nationalist shaping of Chinese digital platforms. Chinese Journal of Communication, 12(3), 257–273.',
        dois: ['https://doi.org/10.1080/17544750.2019.1572633'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_weisz',
        pathKey: 'M_L',
        t: 0.28,
        title: 'Design Principles for GenAI (2024)',
        descEn: 'Peer-reviewed CHI synthesis of design principles for generative AI applications (distinct from industry “A2UI” narratives).',
        takeawayHint: 'Use as an actionable checklist when arguing evaluative criteria for GenAI UX.',
        citation:
          'Weisz, J. D., et al. (2024). Design principles for generative AI applications. In Proceedings of CHI ’24. ACM.',
        dois: ['https://doi.org/10.1145/3613904.3642466'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_perez_sg_ai',
        pathKey: 'M_L',
        t: 0.52,
        title: 'Serious Games & AI (2023)',
        descEn: 'IEEE Access survey on challenges and opportunities of serious games and AI for computational social science.',
        takeawayHint: 'Bridges serious-game practice with AI methods—useful next to Maxim / Kaji style entries.',
        citation:
          'Pérez, J., Castro, M., & López, G. (2023). Serious games and AI: Challenges and opportunities for computational social science. IEEE Access, 11, 62051–62061.',
        dois: ['https://doi.org/10.1109/ACCESS.2023.3286695'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_dhillon_scaffold',
        pathKey: 'M_L',
        t: 0.63,
        title: 'Scaffolding in LM Co-Writing (2024)',
        descEn: 'CHI empirical study on varied scaffolding levels when co-writing with language models (distinct from Jakesch et al. on opinionated LMs).',
        takeawayHint: 'Compare scaffolding manipulations against stance manipulations in co-writing experiments.',
        citation:
          'Dhillon, P. S., Molaei, S., Li, J., Golub, M., Zheng, S., & Robert, L. P. (2024). Shaping human-AI collaboration: Varied scaffolding levels in co-writing with language models. In Proceedings of CHI ’24 (Article 1044, pp. 1–18). ACM.',
        dois: ['https://doi.org/10.1145/3613904.3642134'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_zimmerman',
        pathKey: 'R_R',
        t: 0.35,
        title: 'RtD in HCI (2007)',
        descEn: 'Situates Research through Design as a methodological contribution in HCI.',
        takeawayHint: 'Method anchor: knowledge claims can come from design process and artifacts, not only lab tasks.',
        citation: 'Zimmerman, J., Forlizzi, J., & Evenson, S. (2007). Research through design as a method for interaction design research in HCI. In Proceedings of CHI ’07 (pp. 493–502). ACM.',
        dois: ['https://doi.org/10.1145/1240624.1240704'],
        onReadingList: false,
        color: '#34d399',
        align: 'start',
      },
      {
        id: 'n_maxim',
        pathKey: 'L_L',
        t: 0.4,
        title: 'Serious Game Design (2025)',
        descEn: 'Scoping review synthesizing principles and commonalities across serious-game design frameworks.',
        takeawayHint: 'Extract reusable design principles if you run games/workshops for AI literacy.',
        citation:
          'Maxim, R., & Arnedo-Moreno, J. (2025). Identifying key principles and commonalities in digital serious game design frameworks: Scoping review. JMIR Serious Games, 13, e54075.',
        dois: ['https://doi.org/10.2196/54075'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n_ye',
        pathKey: 'M_M',
        t: 0.45,
        title: 'Interaction as Intelligence (2025)',
        descEn: 'Positions deep human–AI research partnership and interaction itself as a form of intelligence.',
        takeawayHint: 'Useful for arguing “interaction design” is central to research workflows with LLMs.',
        citation: 'Ye, L., et al. (2025). Interaction as intelligence: Deep research with human-AI partnership. arXiv.',
        dois: ['https://doi.org/10.48550/arXiv.2507.15759'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_tei',
        pathKey: 'M_R',
        t: 0.48,
        title: 'Death in Cybernetic Era (2025)',
        descEn: 'Reflects on networked life, virtual agents, and “selfless” selves in a cybernetic era.',
        takeawayHint: 'Bridges philosophy of self with AI agents—good for thesis voice on identity and automation.',
        citation: 'Tei, S. (2025). Death in the cybernetic era: AI, virtual agents, and selfless selves. In SecondDeath (Vol. 76). Springer.',
        dois: ['https://doi.org/10.1007/978-3-031-98808-0_16'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n3',
        pathKey: 'L_M',
        t: 0.5,
        title: 'Dark Patterns of UX (2018)',
        descEn: 'Catalogs deceptive UX patterns that steer users against their interests.',
        takeawayHint: 'Ethical checklist for any adaptive or personalized AI surface.',
        citation:
          'Gray, C. M., Kou, Y., Battles, B., Hoggatt, J., & Toombs, A. L. (2018). The dark (patterns) side of UX design. In Proceedings of CHI ’18 (Paper 534, pp. 1–14). ACM.',
        dois: ['https://doi.org/10.1145/3173574.3174108'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n14',
        pathKey: 'M_M',
        t: 0.55,
        title: 'Emerging Roles (2025)',
        descEn: 'Reviews emerging social roles and relationships between people and interactive AI systems.',
        takeawayHint: 'Name the “role” your users are cast into (copilot, tutor, judge) and its power effects.',
        citation:
          'Lindgren, H. (2025). Emerging roles and relationships among humans and interactive AI systems. International Journal of Human–Computer Interaction, 41(17), 10595–10617.',
        dois: ['https://doi.org/10.1080/10447318.2024.2435693'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_wen',
        pathKey: 'M_R',
        t: 0.58,
        title: 'Digital Stress (2024)',
        descEn: 'Focus-group study on digital stress among Chinese adolescents.',
        takeawayHint: 'Grounds “algorithmic wellbeing” claims in adolescent contexts and qualitative evidence.',
        citation:
          'Wen, Z., Yifan, C., & Gaohui, C. (2024). Digital stress among Chinese adolescents: A focus group study. Information Research, 29(2), 619–634.',
        dois: ['https://doi.org/10.47989/ir292852'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_jakesch',
        pathKey: 'M_M',
        t: 0.62,
        title: 'Co-Writing with Opinionated LMs (2023)',
        descEn: 'Shows how writing with opinionated language models can shift users’ expressed views.',
        takeawayHint: 'Design implication: stance and defaults are not neutral in co-writing tools.',
        citation:
          'Jakesch, M., Bhat, A., Buschek, D., Zalmanson, L., & Naaman, M. (2023). Co-writing with opinionated language models affects users’ views. In Proceedings of CHI ’23 (Article 111, pp. 1–15). ACM.',
        dois: ['https://doi.org/10.1145/3544548.3581196'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n4',
        pathKey: 'R_R',
        t: 0.75,
        title: 'Viral Imaginations (2020)',
        descEn: 'Interdisciplinary public engagement with art during the pandemic (“Viral Imaginations”).',
        takeawayHint: 'Model for participatory / crisis-time knowledge practices beyond lab studies.',
        citation:
          'Stetz, L., Keifer-Boyd, K., & Mekel, M. (2020). Just-in-time ecology of interdisciplinarity: Working with “Viral Imaginations” in pandemic times. Fast Capitalism, 17(1).',
        dois: ['https://doi.org/10.48807/2022.0.0085'],
        onReadingList: true,
        color: '#34d399',
        align: 'start',
      },
      {
        id: 'n8',
        pathKey: 'M_M',
        t: 0.68,
        title: 'Dynamic Grounding (2024)',
        descEn: 'Proposes dynamic grounding and constructive negotiation when designing with AI.',
        takeawayHint: 'Pair with prototyping practice: treat model outputs as negotiable drafts, not answers.',
        citation:
          'Vaithilingam, P., Arawjo, I., & Glassman, E. L. (2024). Imagining a future of designing with AI: Dynamic grounding, constructive negotiation, and sustainable motivation. In Proceedings of DIS ’24 (pp. 289–300). ACM.',
        dois: ['https://doi.org/10.1145/3643834.3661525'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n_cao',
        pathKey: 'M_R',
        t: 0.68,
        title: 'Algorithmic Gossiping (2025)',
        descEn: 'Traces how everyday talk evolves algorithmic imaginaries into folk theories.',
        takeawayHint: 'Method: follow informal sharing, not only survey “AI literacy.”',
        citation:
          'Cao, G., Wen, Z., & Liu, P. (2025). Algorithmic gossiping: Sharing and non-sharing that evolve algorithmic imaginaries to folk theories. Information Research, 30(CoLIS), 664–672.',
        dois: ['https://doi.org/10.47989/ir30CoLIS51922'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n7',
        pathKey: 'M_L',
        t: 0.75,
        title: 'Farsight (2024)',
        descEn: 'Fosters responsible-AI awareness during early application prototyping.',
        takeawayHint: 'Embed ethics checkpoints in the prototype lifecycle, not only in deployment reviews.',
        citation:
          'Wang, Z. J., Kulkarni, C., Wilcox, L., Terry, M., & Madaio, M. (2024). Farsight: Fostering responsible AI awareness during AI application prototyping. In Proceedings of CHI ’24 (Article 976, pp. 1–40). ACM.',
        dois: ['https://doi.org/10.1145/3613904.3642335'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_algomirror',
        pathKey: 'L_M',
        t: 0.77,
        title: 'Algorithmic Mirror',
        descEn: 'Interactive tool to promote self-reflection on YouTube recommendation behavior.',
        takeawayHint: 'Template: reflective UI + behavioral traces + user sensemaking.',
        citation:
          'Kondo, Y., Dunnell, K., Xiao, Q., Zhao, J., & Rocher, L. (2025). Algorithmic mirror: Designing an interactive tool to promote self-reflection for YouTube recommendations. CHI Workshop on Human-AI Interaction for Augmented Reasoning.',
        dois: ['https://doi.org/10.48550/arXiv.2504.16615'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n9',
        pathKey: 'M_M',
        t: 0.75,
        title: 'What makes it mine? (2024)',
        descEn: 'Explores psychological ownership in human–AI co-creation.',
        takeawayHint: 'If your system co-creates content, measure “mine-ness” and attribution anxiety.',
        citation:
          'Xu, Y., Cheng, M., & Kuzminykh, A. (2024). What makes it mine? Exploring psychological ownership over human-AI co-creations. In Proceedings of GI ’24 (Article 35, pp. 1–8). ACM.',
        dois: ['https://doi.org/10.1145/3670947.3670974'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n11',
        pathKey: 'M_R',
        t: 0.78,
        title: 'RtD for GenAI (2024)',
        descEn: 'Responds to generative AI through a Research-through-Design lab study (Ryelands AI Lab).',
        takeawayHint: 'RtD can surface socio-technical tensions that surveys miss when tech is still unstable.',
        citation:
          'Benjamin, J. J., Lindley, J., Edwards, E., Rubegni, E., Korjakow, T., Grist, D., & Sharkey, R. (2024). Responding to generative AI technologies with research-through-design: The Ryelands AI Lab as an exploratory study. In Proceedings of DIS ’24 (pp. 1823–1841). ACM.',
        dois: ['https://doi.org/10.1145/3643834.3660677'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n12',
        pathKey: 'L_R',
        t: 0.82,
        title: 'Social Media Regret (2025)',
        descEn: 'Large-scale screenshot analysis of regretted social media behaviors with a multimodal LLM.',
        takeawayHint: 'Regret is a measurable UX outcome for feed and recommendation systems.',
        citation:
          'Guo, L., Fu, Y., Lin, X., Xu, X., Chang, Y.-J., & Hiniker, A. (2025). What social media use do people regret? An analysis of 34k smartphone screenshots with multimodal LLM. In Proceedings of CHI ’25 (Article 972, pp. 1–23). ACM.',
        dois: ['https://doi.org/10.1145/3706598.3713724'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n_ding',
        pathKey: 'L_M',
        t: 0.83,
        title: 'Metaverse? No, thanks! (2025)',
        descEn: 'Unpacks mechanisms behind Generation Z’s resistance to metaverse-style platforms.',
        takeawayHint: 'Resistance is structured: identify friction between identity labor and platform promises.',
        citation:
          'Ding, N., Hu, L., Zhao, Q., Kim, K. T., & Chen, M. (2025). Metaverse? No, thanks! Exploring the mechanisms behind Generation Z’s resistance behavior. Frontiers in Psychology, 16, 1672330.',
        dois: ['https://doi.org/10.3389/fpsyg.2025.1672330'],
        onReadingList: true,
        color: '#c084fc',
        align: 'end',
      },
      {
        id: 'n_moon',
        pathKey: 'M_M',
        t: 0.86,
        title: 'Homogenizing Effect (2025)',
        descEn: 'Empirical comparison suggesting LLMs can homogenize creative diversity in writing.',
        takeawayHint: 'Counterpoint to “diversity by default” claims for generative writing aids.',
        citation:
          'Moon, K., Green, A. E., & Kushlev, K. (2025). Homogenizing effect of large language models (LLMs) on creative diversity: An empirical comparison of human and ChatGPT writing. Computers in Human Behavior: Artificial Humans, 6, 100207.',
        dois: ['https://doi.org/10.1016/j.chbah.2025.100207'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'end',
      },
      {
        id: 'n_kaji',
        pathKey: 'M_R',
        t: 0.88,
        title: 'Performance or Governance? (2025)',
        descEn: 'Serious game and workshop as tools for responsible-AI awareness.',
        takeawayHint: 'Games/workshops can be governance interventions, not just communication.',
        citation:
          'Kaji, H., Kuribayashi, J., Ohtani, H., & Ema, A. (2025). Performance or governance? Serious game and workshop as a tool for fostering awareness of responsible AI. In CHI ’25 Extended Abstracts (Article 431, pp. 1–6). ACM.',
        dois: ['https://doi.org/10.1145/3706599.3719951'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n13',
        pathKey: 'M_L',
        t: 0.88,
        title: 'Dead-ends to Dialogue (2025)',
        descEn: 'Workshop framing on moving GenAI interactions from dead ends to dialogic design.',
        takeawayHint: 'Useful for positioning design research contributions in GenAI companion UX.',
        citation:
          'van der Maden, W., et al. (2025). From dead-ends to dialogue: Third workshop on design research & GenAI. In Companion Publication of DIS ’25 (pp. 42–46). ACM.',
        dois: ['https://doi.org/10.1145/3715668.3734170'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
      {
        id: 'n6',
        pathKey: 'M_M',
        t: 0.98,
        title: 'Self-Efficacy in Conversational AI (2025)',
        descEn: 'Conversation progress guide: UI system to enhance self-efficacy when using conversational AI.',
        takeawayHint: 'Concrete UI pattern: progress scaffolding for perceived competence in chat UIs.',
        citation:
          'Jeong, D., Shin, S., & Jeong, J. (2025). Conversation progress guide: UI system for enhancing self-efficacy in conversational AI. In Proceedings of CHI ’25 (Article 180, pp. 1–11). ACM.',
        dois: ['https://doi.org/10.1145/3706598.3714222'],
        onReadingList: true,
        color: '#60a5fa',
        align: 'start',
      },
];

const MapComponent = () => {
  const { takeaways, persistTakeaways } = useTakeaways();
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, data: null });
  const [selectedId, setSelectedId] = useState(null);

  const rawNodes = useMemo(() => LITERATURE_RAW_LIST.map(enrichLiteratureNode), []);

  const nodes = useMemo(() => {
    return rawNodes.map((node) => {
      const coords = getPointOnCurve(node.t, pathsDef[node.pathKey].pts);
      return { ...node, x: coords.x, y: coords.y };
    });
  }, [rawNodes]);

  const selected = useMemo(() => rawNodes.find((n) => n.id === selectedId) || null, [rawNodes, selectedId]);

  const handleMouseEnter = (e, node) => {
    setTooltip({ show: true, x: e.clientX, y: e.clientY, data: node });
  };
  const handleMouseLeave = () => setTooltip((prev) => ({ ...prev, show: false }));

  const draftTakeaway = selected ? takeaways[selected.id] ?? '' : '';

  return (
    <div className="relative flex h-full min-h-0 w-full overflow-hidden bg-slate-50 font-sans">
      {/* 左侧：地图 */}
      <div className="relative min-w-0 flex-1 overflow-hidden">
        {READING_LIST_NOT_ON_MAP.length > 0 && (
          <div className="absolute left-0 right-0 top-0 z-20 max-h-[28vh] overflow-y-auto border-b border-amber-200/80 bg-amber-50/95 px-4 py-2 text-xs text-amber-950 shadow-sm backdrop-blur-sm">
            <p className="font-semibold">阅读列表中未出现在本图上的条目（共 {READING_LIST_NOT_ON_MAP.length} 篇）</p>
            <ul className="mt-1 list-inside list-decimal leading-snug text-amber-900/90">
              {READING_LIST_NOT_ON_MAP.map((line) => (
                <li key={line.slice(0, 80)} className="mb-1">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          className={`flex h-full items-center justify-center ${READING_LIST_NOT_ON_MAP.length > 0 ? 'pt-[min(28vh,7rem)]' : 'pt-4'}`}
          onClick={() => setSelectedId(null)}
          onKeyDown={(e) => e.key === 'Escape' && setSelectedId(null)}
          role="presentation"
        >
          <svg viewBox="0 0 1200 900" className="h-full max-h-full w-full max-w-[1200px]" preserveAspectRatio="xMidYMid meet">
            <g className="text-sm font-medium text-gray-400">
              <text x="50" y="820" dominantBaseline="middle">
                Theory
              </text>
              <path d="M 80 800 L 80 120" stroke="#cbd5e1" strokeWidth="2" markerEnd="url(#arrow)" />
              <text x="50" y="100" dominantBaseline="middle">
                Practice / Prototyping
              </text>
            </g>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#cbd5e1" />
              </marker>
            </defs>

            <g className="text-center text-lg font-bold text-gray-800" textAnchor="middle">
              <line x1="120" y1="850" x2="280" y2="850" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="200" y="880">
                Critical &amp; Reflective
              </text>
              <line x1="520" y1="850" x2="680" y2="850" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="600" y="880">
                Generative &amp; Algorithmic
              </text>
              <line x1="920" y1="850" x2="1080" y2="850" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="1000" y="880">
                Public Engagement &amp; RtD
              </text>
            </g>

            <g className="text-center text-lg font-bold text-gray-800" textAnchor="middle">
              <line x1="120" y1="70" x2="280" y2="70" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="200" y="50">
                Design Thinking
              </text>
              <line x1="520" y1="70" x2="680" y2="70" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="600" y="50">
                Human Agency
              </text>
              <line x1="920" y1="70" x2="1080" y2="70" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round" />
              <text x="1000" y="50">
                Social Computing
              </text>
            </g>

            {Object.entries(pathsDef).map(([key, data]) => (
              <path
                key={key}
                d={`M ${data.pts[0].x} ${data.pts[0].y} C ${data.pts[1].x} ${data.pts[1].y}, ${data.pts[2].x} ${data.pts[2].y}, ${data.pts[3].x} ${data.pts[3].y}`}
                stroke={data.color}
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            ))}

            {nodes.map((node) => {
              let textX = node.x;
              if (node.align === 'end') textX = node.x - 14;
              if (node.align === 'start') textX = node.x + 14;
              const isSel = node.id === selectedId;
              return (
                <g
                  key={node.id}
                  className="cursor-pointer transition-transform duration-300 hover:scale-[1.05]"
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  onMouseEnter={(e) => handleMouseEnter(e, node)}
                  onMouseLeave={handleMouseLeave}
                  onMouseMove={(e) => setTooltip((prev) => ({ ...prev, x: e.clientX, y: e.clientY }))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(node.id);
                  }}
                >
                  <circle cx={node.x} cy={node.y} r="10" fill="#ffffff" />
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSel ? 8 : 6}
                    fill={isSel ? node.color : '#fff'}
                    stroke={node.color}
                    strokeWidth="3"
                  />
                  <text
                    x={textX}
                    y={node.y}
                    fill={isSel ? '#111827' : '#4b5563'}
                    fontSize="13"
                    fontWeight={isSel ? '600' : 'normal'}
                    textAnchor={node.align}
                    dominantBaseline="middle"
                    className="pointer-events-none drop-shadow-sm"
                  >
                    {node.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {tooltip.show && tooltip.data && (
          <div
            className="pointer-events-none absolute z-50 mt-4 max-w-[min(320px,90vw)] -translate-x-1/2 transform rounded-xl border border-gray-100 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              borderTop: `4px solid ${tooltip.data.color}`,
            }}
          >
            <h3 className="mb-1 text-sm font-bold text-gray-800">{tooltip.data.title}</h3>
            <p className="text-xs leading-relaxed text-gray-600">{tooltip.data.descEn}</p>
            {tooltip.data.trajectory && (
              <div className="mt-2 flex flex-wrap gap-1">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${pillClass('theme')}`}>
                  From: {tooltip.data.trajectory.fromLabel}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${pillClass('theme')}`}>
                  Toward: {tooltip.data.trajectory.toLabel}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${pillClass('type')}`}>
                  {RESOURCE_TYPE_LABELS[tooltip.data.resourceType] || tooltip.data.resourceType}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${pillClass('role')}`}>
                  {KNOWLEDGE_ROLE_LABELS[tooltip.data.knowledgeRole] || tooltip.data.knowledgeRole}
                </span>
              </div>
            )}
            <p className="mt-1 text-[10px] text-gray-400">Click node for citation, DOI, tags, and takeaway notes →</p>
          </div>
        )}
      </div>

      {/* 右侧：详情与 Takeaway */}
      <aside
        className="flex w-[min(100%,380px)] shrink-0 flex-col border-l border-slate-200 bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-800">Paper detail</h2>
          <p className="text-xs text-slate-500">
            Hover for summary; click for citation, DOI, <strong>territory + venue + role</strong> tags, and takeaways.
          </p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3">
          {!selected ? (
            <p className="text-sm text-slate-500">Select a point on the map to view citation, DOI links, and save your takeaway.</p>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-medium uppercase ${
                    selected.onReadingList ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {selected.onReadingList ? 'On your reading list' : 'Extra on map only'}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{selected.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{selected.descEn}</p>

              {selected.trajectory && (
                <section className="mt-4 rounded-lg border border-slate-100 bg-slate-50/80 p-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Territory tags (from path)</h4>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">
                    This node sits on a trajectory between two theme columns. It is tagged with <strong>both</strong> the starting
                    (bottom) territory and the destination (top) territory, plus how the source functions in your knowledge base.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${pillClass('theme')}`}>
                      From: {selected.trajectory.fromLabel}
                    </span>
                    <span className="text-slate-400" aria-hidden>
                      →
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${pillClass('theme')}`}>
                      Toward: {selected.trajectory.toLabel}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${pillClass('type')}`}>
                      {RESOURCE_TYPE_LABELS[selected.resourceType] || selected.resourceType}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${pillClass('role')}`}>
                      {KNOWLEDGE_ROLE_LABELS[selected.knowledgeRole] || selected.knowledgeRole}
                    </span>
                  </div>
                </section>
              )}

              <section className="mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Citation</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-800">{selected.citation}</p>
              </section>

              {selected.dois.length > 0 && (
                <section className="mt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">DOI / link</h4>
                  <ul className="mt-1 space-y-1">
                    {selected.dois.map((url) => (
                      <li key={url}>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-blue-600 underline hover:text-blue-800">
                          {url.replace('https://doi.org/', 'doi:')}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="mt-4 rounded-lg bg-slate-50 p-3">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested takeaway</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{selected.takeawayHint}</p>
              </section>

              <section className="mt-4 flex min-h-[140px] flex-1 flex-col">
                <label htmlFor="takeaway-input" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Your takeaway
                </label>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  编辑后约半秒内会写入项目根目录的 <code className="rounded bg-slate-100 px-1">takeaways.json</code>
                  （需用 <code className="rounded bg-slate-100 px-1">npm run dev</code> 或 <code className="rounded bg-slate-100 px-1">npm run preview</code> 打开）。下次打开会自动从该文件加载；本地浏览器里也保留一份副本以防离线。
                </p>
                <textarea
                  id="takeaway-input"
                  className="mt-1 min-h-[120px] flex-1 resize-y rounded-md border border-slate-200 p-2 text-sm text-slate-800 outline-none ring-blue-500 focus:ring-2"
                  placeholder="Write what matters for your thesis / project…"
                  value={draftTakeaway}
                  onChange={(e) =>
                    persistTakeaways((prev) => ({
                      ...prev,
                      [selected.id]: e.target.value,
                    }))
                  }
                />
                <button
                  type="button"
                  className="mt-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  onClick={() =>
                    persistTakeaways((prev) => {
                      const next = { ...prev };
                      delete next[selected.id];
                      return next;
                    })
                  }
                >
                  Clear notes for this paper
                </button>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MapComponent;
