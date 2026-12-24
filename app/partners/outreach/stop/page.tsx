import OutreachStop from "../../../components/OutreachStop";
import PlatformShell from "../../../components/PlatformShell";

export const metadata = {
  title: "Stop emails | XRED EYEZ",
  description: "Stop marketing emails from XRED EYEZ.",
  robots: { index: false, follow: false },
};

export default async function StopPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  return (
    <PlatformShell>
      <div className="wrap">
        <header className="page-head">
          <h1>Stop our emails</h1>
          <p>We&apos;ll stop writing to this address about XRED EYEZ. It won&apos;t change your listing.</p>
        </header>
        <OutreachStop id={typeof c === "string" ? c : undefined} />
      </div>
    </PlatformShell>
  );
}
