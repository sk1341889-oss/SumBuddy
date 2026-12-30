export type ServiceCategory = 'all' | 'bookkeeping' | 'compliance' | 'operations';

export interface AccountingService {
  id: string;
  number: string;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  cadence: string;
  turnaround: string;
  idealFor: string;
  summary: string;
  deliverables: string[];
  featuredImage?: string;
  featuredImageAlt?: string;
}

export interface PracticeMetric {
  value: string;
  label: string;
  context: string;
}

export interface OnboardingStage {
  number: string;
  title: string;
  timeframe: string;
  description: string;
  outcome: string;
}

export type TransactionTier = 'under-250' | '250-1000' | '1000-plus';

export const PRACTICE_INFO = {
  brandName: 'SumBuddy',
  legalName: 'SumBuddy',
  tagline: 'Your Friendly Finance Partners',
  logoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-29_at_10.28.39_PM_59773bf1.jpeg',
  email: 'SumBuddy@outlook.in',
  phone: '6379865512',
  phoneHref: 'tel:+916379865512',
  hours: 'Mon–Sat, 9:30 AM – 6:30 PM IST',
  platforms: 'QuickBooks · Xero · Zoho Books · TallyPrime',
  heroImage: '/src/assets/images/hero_accounting_practice_1798656975312.jpg',
  heroImageAlt:
    'SumBuddy accounting partners reviewing monthly financial ledgers and compliance binders in a sunlit modern office.',
};

export const PRACTICE_METRICS: PracticeMetric[] = [
  {
    value: '99.8%',
    label: 'On-time filing record',
    context: 'GST returns, TDS & annual tax filings submitted ahead of statutory deadlines',
  },
  {
    value: '5th Day',
    label: 'Monthly books close',
    context: 'Reconciled bank, card & ledger statements closed by business day five',
  },
  {
    value: '7 Core',
    label: 'Integrated practices',
    context: 'Bookkeeping, clean up, GST, tax, AR/AP & MIS under one team',
  },
  {
    value: '100%',
    label: 'Audit-ready ledgers',
    context: 'Documented supporting schedules and clean trail for statutory audits',
  },
];

export const ACCOUNTING_SERVICES: AccountingService[] = [
  {
    id: 'books-accounting',
    number: '01.',
    title: 'Books Accounting',
    category: 'bookkeeping',
    categoryLabel: 'Bookkeeping & Clean Up',
    cadence: 'Monthly Retainer',
    turnaround: 'Closed by 5th business day',
    idealFor: 'Growing businesses needing accurate day-to-day ledgers',
    summary:
      'Complete double-entry bookkeeping covering daily transaction categorization, bank and credit card reconciliations, payroll journal entries, and clean month-end trial balances.',
    deliverables: [
      'Chart of accounts structuring & daily expense/revenue recording',
      'Monthly bank, credit card, payment gateway & loan reconciliations',
      'Accruals, prepaid schedules, depreciation & payroll journal entries',
      'Month-end Trial Balance, Profit & Loss, and Balance Sheet pack',
    ],
    featuredImage: '/src/assets/images/service_bookkeeping_ledger_1798656975699.jpg',
    featuredImageAlt:
      'Clean modern accounting desk with printed financial ledger sheets, dark minimalist calculator, and pen in morning light.',
  },
  {
    id: 'gst-filing',
    number: '02.',
    title: 'GST Filing',
    category: 'compliance',
    categoryLabel: 'GST & Tax Filing',
    cadence: 'Monthly / Quarterly',
    turnaround: 'Filed 3+ days before due date',
    idealFor: 'GST-registered traders, service providers & e-commerce firms',
    summary:
      'Accurate GST computation, invoice-level input tax credit (ITC) reconciliation, and timely return filings so your business stays fully compliant without notices or late fees.',
    deliverables: [
      'Monthly & quarterly GSTR-1 and GSTR-3B preparation and filing',
      'Purchase register matching against GSTR-2B to safeguard ITC claims',
      'HSN/SAC code review, e-invoice validation & reverse-charge checks',
      'Annual GST reconciliation (GSTR-9) and compliance notice support',
    ],
  },
  {
    id: 'books-clean-up',
    number: '03.',
    title: 'Books Clean Up',
    category: 'bookkeeping',
    categoryLabel: 'Bookkeeping & Clean Up',
    cadence: 'One-Time Project',
    turnaround: 'Delivered in 1–3 weeks',
    idealFor: 'Businesses with messy, overdue, or unreconciled prior-period books',
    summary:
      'Structured historical catch-up and ledger remediation to clear suspense balances, fix duplicate entries, reconcile old bank feeds, and bring your accounts up to audit-ready accuracy.',
    deliverables: [
      'Multi-month or multi-year historical transaction catch-up',
      'Duplicate entry removal, uncategorized & suspense account clearing',
      'Opening balance verification against filed tax returns',
      'Post-clean-up diagnostic memo with controls to keep books tidy',
    ],
  },
  {
    id: 'tax-filing',
    number: '04.',
    title: 'Tax Filing',
    category: 'compliance',
    categoryLabel: 'GST & Tax Filing',
    cadence: 'Quarterly & Annual',
    turnaround: 'Structured pre-close planning',
    idealFor: 'Proprietorships, partnerships, LLPs & private companies',
    summary:
      'End-to-end business tax preparation, advance tax computation, TDS/withholding returns, and deduction reviews designed to keep filings accurate and cash outflows predictable.',
    deliverables: [
      'Annual corporate, LLP, partnership & proprietor income tax returns',
      'Quarterly advance tax projections & installment scheduling',
      'Monthly/quarterly TDS/withholding computation & certificate issuance',
      'Tax-ready supporting schedules and depreciation registers',
    ],
  },
  {
    id: 'accounts-receivable',
    number: '05.',
    title: 'Accounts Receivable Maintenance',
    category: 'operations',
    categoryLabel: 'AR, AP & MIS Reporting',
    cadence: 'Weekly / Monthly',
    turnaround: 'Weekly aging updates',
    idealFor: 'B2B service firms & wholesalers improving cash collection speed',
    summary:
      'Disciplined customer invoicing, payment application, credit-note tracking, and structured aging follow-ups that shorten Days Sales Outstanding (DSO) and protect working capital.',
    deliverables: [
      'Accurate customer invoice generation and dispatch tracking',
      'Daily/weekly cash receipt matching & partial-payment allocation',
      '30 / 60 / 90+ day receivables aging reports & reminder cadences',
      'Customer ledger reconciliation and dispute documentation',
    ],
  },
  {
    id: 'accounts-payable',
    number: '06.',
    title: 'Accounts Payable Maintenance',
    category: 'operations',
    categoryLabel: 'AR, AP & MIS Reporting',
    cadence: 'Weekly / Monthly',
    turnaround: 'Scheduled weekly pay runs',
    idealFor: 'Operating businesses managing high vendor & contractor volume',
    summary:
      'Three-way bill verification, approval workflows, vendor ledger reconciliations, and organized payment batches so suppliers are paid accurately without duplicate payouts or missed terms.',
    deliverables: [
      'Vendor bill capture, PO/receipt matching & expense coding',
      'Weekly payable aging schedules and cash-prioritized payment batches',
      'Vendor statement reconciliation & debit-note adjustments',
      'Tax-withholding (TDS) verification prior to vendor disbursement',
    ],
  },
  {
    id: 'mis-reporting',
    number: '07.',
    title: 'MIS Reporting',
    category: 'operations',
    categoryLabel: 'AR, AP & MIS Reporting',
    cadence: 'Monthly Executive Pack',
    turnaround: 'Delivered by 7th business day',
    idealFor: 'Founders, CFOs & boards requiring clear monthly decision numbers',
    summary:
      'Decision-ready Management Information System reports translating raw ledger data into departmental profitability, budget-vs-actual variance analysis, and 13-week cash-flow visibility.',
    deliverables: [
      'Executive P&L, Balance Sheet & Cash-Flow summary with commentary',
      'Budget vs. actual variance analysis across cost centers & revenue lines',
      'Gross margin, unit economics, burn rate & working-capital KPI tracking',
      'Monthly 30-minute walkthrough call with your dedicated senior controller',
    ],
    featuredImage: '/src/assets/images/service_mis_reporting_1798656976735.jpg',
    featuredImageAlt:
      'Senior financial advisors discussing monthly management reporting charts and cash-flow tables at a sunlit boardroom table.',
  },
];

export const ONBOARDING_STAGES: OnboardingStage[] = [
  {
    number: '01.',
    title: 'Ledger & Compliance Diagnostic',
    timeframe: 'Days 1–3',
    description:
      'We review your current accounting software, prior GST/tax returns, open AR/AP balances, and reporting goals to confirm exact scope and fixed monthly pricing.',
    outcome: 'Fixed Quote & Onboarding Checklist',
  },
  {
    number: '02.',
    title: 'System Setup & Historical Clean Up',
    timeframe: 'Weeks 1–2',
    description:
      'We standardize your chart of accounts, connect bank feeds, resolve any historical clean-up backlogs, and set up approval workflows for vendor bills and filings.',
    outcome: 'Clean Opening Balances & Filing Calendar',
  },
  {
    number: '03.',
    title: 'Recurring Close, Filings & MIS Delivery',
    timeframe: 'Monthly Cadence',
    description:
      'Your dedicated accounting pod closes books by the 5th business day, submits GST and tax filings ahead of schedule, and delivers your monthly MIS pack with review notes.',
    outcome: 'On-Time Filings & Executive Financial Pack',
  },
];

export const TRANSACTION_TIERS: { id: TransactionTier; label: string; helper: string }[] = [
  { id: 'under-250', label: 'Under 250 / mo', helper: 'Early-stage or lean entity' },
  { id: '250-1000', label: '250–1,000 / mo', helper: 'Growing SME or multi-channel' },
  { id: '1000-plus', label: '1,000+ / mo', helper: 'High-volume or multi-entity' },
];

export const CONSULTATION_SLOTS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Afternoon (12:00 PM – 4:00 PM)',
  'Late Afternoon (4:00 PM – 6:30 PM)',
];
