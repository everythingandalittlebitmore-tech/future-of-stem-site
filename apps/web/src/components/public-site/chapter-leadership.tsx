import Image from "next/image";

export type ChapterLeader = {
  name: string;
  role: string;
  contribution: string;
  portrait?: string;
  linkedinUrl?: string;
};

function profileUrl(leader: ChapterLeader) {
  if (!leader.linkedinUrl) return undefined;
  try {
    const url = new URL(leader.linkedinUrl);
    if (url.protocol === "https:" && ["linkedin.com", "www.linkedin.com"].includes(url.hostname) && /^\/in\/[^/]+\/?$/.test(url.pathname) && !url.username && !url.password) return url.href;
  } catch { /* Unverified destinations render as plain names. */ }
  return undefined;
}

function Profile({ leader }: { leader: ChapterLeader }) {
  const href = profileUrl(leader);
  return <article className="profile">
    {leader.portrait ? <Image className="portrait" src={leader.portrait} alt="" width={600} height={750} sizes="(max-width: 720px) min(320px, 90vw), 320px" /> :
      <div className="portrait portrait-initials" aria-hidden="true">{leader.name.split(" ").map(part => part[0]).join("")}</div>}
    <div className="profile-copy">
      <p className="role">{leader.role}</p>
      <h3>{leader.name}</h3>
      <p>{leader.contribution}</p>
      {href && <a className="leader-link" href={href} aria-label={`View ${leader.name} on LinkedIn`}>LinkedIn<span aria-hidden="true"> ↗</span></a>}
    </div>
  </article>;
}

export function ChapterLeadership({ leaders }: { leaders: ChapterLeader[] }) {
  if (!leaders.length) return null;
  return <section className="people" id="chapter-people" tabIndex={-1}>
    <div className="wrap">
      <h2><span className="rule">Meet the chapter</span></h2>
      <div className={`people-grid count-${leaders.length}`}>{leaders.map(leader => <Profile key={leader.role + leader.name} leader={leader} />)}</div>
    </div>
  </section>;
}
