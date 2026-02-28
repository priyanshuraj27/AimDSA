/**
 * Parse company frequency string to a numeric weight for question selection.
 * Examples: "45.2%", "High", "Medium", "Low", "N/A"
 */
export function parseFrequencyWeight(frequency) {
    if (!frequency || frequency === "N/A") return 1;
    const s = String(frequency).trim();
    const pct = parseFloat(s.replace("%", ""));
    if (!Number.isNaN(pct)) return 1 + pct / 100; // e.g. 45% -> 1.45
    const lower = s.toLowerCase();
    if (lower === "high") return 2.5;
    if (lower === "medium") return 1.5;
    if (lower === "low") return 1.1;
    return 1;
}

/** Time period recency: more recent = higher weight */
const TIME_PERIOD_WEIGHT = {
    "30-days": 2,
    "3-months": 1.5,
    "6-months": 1.3,
    "6+ months": 1.1,
    "all": 1,
};

export function getTimePeriodWeight(timePeriod) {
    if (!timePeriod) return 1;
    return TIME_PERIOD_WEIGHT[timePeriod] ?? 1;
}

/**
 * Get the company-specific entry from a question's companies array.
 */
export function getCompanyEntry(question, companyName) {
    const name = companyName?.toLowerCase?.()?.trim?.();
    if (!name || !question.companies?.length) return null;
    return question.companies.find(c => c.name === name) || null;
}

/**
 * Compute a single score for a question for a given company (frequency + recency).
 */
export function getQuestionScoreForCompany(question, companyName) {
    const entry = getCompanyEntry(question, companyName);
    if (!entry) return 1;
    const freq = parseFrequencyWeight(entry.frequency);
    const recency = getTimePeriodWeight(entry.timePeriod);
    return freq * recency;
}
