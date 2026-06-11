'use client';

interface PartnerCardProps {
  name: string;
  profilePhoto: string | null;
  avgRating: number;
  maskedPhone: string;
}

export function PartnerCard({
  name,
  profilePhoto,
  avgRating,
  maskedPhone,
}: PartnerCardProps) {
  return (
    <div className="glass-card flex items-center gap-4 p-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary/10 text-2xl">
        {profilePhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profilePhoto} alt={name} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          '🧑‍🤝‍🧑'
        )}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-text-muted">
          ★ {avgRating.toFixed(1)} · Your delivery partner
        </p>
      </div>
      <a
        href={`tel:${maskedPhone}`}
        className="rounded-full border px-4 py-2 text-sm font-medium"
      >
        Call
      </a>
    </div>
  );
}
