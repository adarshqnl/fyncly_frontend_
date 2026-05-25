// ── Plan-based limits for projection years and loan amounts ──────────────────
// Used across the frontend to enforce plan constraints

export const PLAN_YEAR_LIMITS = {
  free:       3,
  starter:    5,
  pro:        7,
  enterprise: 10,
};

export const PLAN_LOAN_LIMITS = {
  free:       200000,      // ₹2 Lakhs
  starter:    1000000,     // ₹10 Lakhs
  pro:        5000000,     // ₹50 Lakhs
  enterprise: Infinity,    // Unlimited
};

export const PLAN_LOAN_LABEL = {
  free:       'Under ₹2 Lakhs',
  starter:    'Up to ₹10 Lakhs',
  pro:        'Up to ₹50 Lakhs',
  enterprise: 'Unlimited',
};

// How many year options to show (1, 2, 3 ... up to limit)
export const getYearOptions = (plan) => {
  const max = PLAN_YEAR_LIMITS[plan] ?? 3;
  return Array.from({ length: max }, (_, i) => i + 1);
};

export const fmtLoanLimit = (plan) => PLAN_LOAN_LABEL[plan] ?? 'Under ₹2 Lakhs';

export const PLAN_META = {
  free: {
    label: 'Free',
    icon: '🆓',
    yearLimit: 3,
    loanLimit: 200000,
    loanLabel: 'Under ₹2 Lakhs',
    color: 'bg-gray-100 text-gray-600',
  },
  starter: {
    label: 'Starter',
    icon: '🚀',
    yearLimit: 5,
    loanLimit: 1000000,
    loanLabel: 'Up to ₹10 Lakhs',
    color: 'bg-blue-100 text-blue-700',
  },
  pro: {
    label: 'Pro',
    icon: '⚡',
    yearLimit: 7,
    loanLimit: 5000000,
    loanLabel: 'Up to ₹50 Lakhs',
    color: 'bg-amber-100 text-amber-700',
  },
  enterprise: {
    label: 'Enterprise',
    icon: '🏢',
    yearLimit: 10,
    loanLimit: Infinity,
    loanLabel: 'Unlimited',
    color: 'bg-purple-100 text-purple-700',
  },
};
