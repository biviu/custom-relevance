import type { Metadata } from "next";
import { RankingPlayground } from "@/components/ranking-playground";
import { MAPS_URL } from "@/lib/site";

const TITLE = "Rank a list on your own factors";
const DESCRIPTION =
  "Pick a list, add the factors that matter to you and weigh them. Biviu scores every item on every factor and ranks the list. Free, no sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${MAPS_URL}/ranking` },
  openGraph: { title: `Biviu | ${TITLE}`, description: DESCRIPTION, url: `${MAPS_URL}/ranking` },
  twitter: { card: "summary_large_image", title: `Biviu | ${TITLE}`, description: DESCRIPTION },
};

export default function RankingPage() {
  return <RankingPlayground />;
}
