export const PLAN_CATALOG = [
  {
    id: "free-trial",
    name: "Free Trial",
    icon: "✦",
    tone: "membership-lime",
    priceKes: 0,
    summary: "Start building helpful routines with a supportive community.",
    features: ["Personal goals", "Basic habit tracking", "Wellbeing journal", "Community access"],
  },
  {
    id: "plus",
    name: "Plus",
    icon: "◒",
    tone: "membership-peach",
    priceKes: 299,
    summary: "Go further with deeper tracking and a wider choice of programs.",
    features: ["Advanced tracking", "Progress reports", "More wellbeing programs"],
  },
  {
    id: "ultra",
    name: "Ultra",
    icon: "✳",
    tone: "membership-violet",
    priceKes: 600,
    summary: "Bring your progress together with personal guidance and deeper insights.",
    features: ["AI wellbeing companion", "Personalized plans", "Deep analytics"],
  },
] as const;

export type PlanId = (typeof PLAN_CATALOG)[number]["id"];
export function getPlan(planId: string) {
  return PLAN_CATALOG.find(plan => plan.id === planId);
}
