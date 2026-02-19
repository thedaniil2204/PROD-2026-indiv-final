import RoundPageClient from "./RoundPageClient";

export function generateStaticParams() {
  return [{ roundId: "1" }, { roundId: "2" }];
}

type RoundPageProps = {
  params: Promise<{ roundId: string }>;
};

export default async function RoundPage({ params }: RoundPageProps) {
  const { roundId } = await params;
  return <RoundPageClient roundId={roundId} />;
}
