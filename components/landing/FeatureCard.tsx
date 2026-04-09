interface FeatureCardProps {
  icon: string
  title: string
  description: string
  isMobile: boolean
  animationDelay?: number
}

export function FeatureCard({
  icon,
  title,
  description,
  isMobile,
  animationDelay = 0,
}: FeatureCardProps) {
  return (
    <div
      className="bg-bg-surface border border-border rounded-2xl animate-geo-fade"
      style={{
        padding: isMobile ? '18px 16px' : '24px 22px',
        animationDelay: `${animationDelay}s`,
        animationFillMode: 'both',
      }}
    >
      <div className="text-2xl mb-3 opacity-70">{icon}</div>
      <h3 className="text-[15px] font-bold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-muted leading-relaxed">{description}</p>
    </div>
  )
}
