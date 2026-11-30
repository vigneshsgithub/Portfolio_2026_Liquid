import { profile } from '@/data/profile';

export default function Footer() {
  return (
    <footer className="wrap flex flex-col items-center justify-between gap-3 pb-28 pt-10 text-center font-mono text-[11px] uppercase tracking-wider text-muted sm:flex-row sm:text-left">
      <p>Designed &amp; built by {profile.name} with AI agents</p>
      <p className="flex gap-4">
        <a href={`mailto:${profile.email}`} className="hover:text-fg">
          {profile.email}
        </a>
        <a href={profile.phoneHref} className="hover:text-fg">
          {profile.phone}
        </a>
      </p>
      <p>© {new Date().getFullYear()} · press ⌘K</p>
    </footer>
  );
}
