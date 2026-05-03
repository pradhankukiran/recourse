import { TimelineView } from "@/components/TimelineView";

export default async function TimelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TimelineView timelineId={id} />;
}
