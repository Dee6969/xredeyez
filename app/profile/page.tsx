import Link from "next/link";
import MembershipTeaser from "../components/MembershipTeaser";
import PlatformShell from "../components/PlatformShell";

export const metadata = {
  description: "Your XRED EYEZ profile.",
  robots: { index: false, follow: false },
  title: "Profile Preview | XRED EYEZ",
};

export default function ProfilePage() {
  return (
    <PlatformShell>
      <section className="platform-hero">
        <h1 className="platform-title">Your profile</h1>
        <p className="platform-lede">
          Accounts are not open yet. Anything you save is kept on this device.
        </p>
        <div className="platform-action-row">
          <Link href="/saved" data-hover className="platform-primary-action">
            View saved places
          </Link>
          <Link href="/vault" data-hover className="platform-secondary-action">
            Join the waitlist
          </Link>
        </div>
      </section>
      <section className="platform-section">
        <MembershipTeaser />
      </section>
    </PlatformShell>
  );
}
