/**
 * Psychological stat cards with motivational contextual lines
 */

const statCards = [
  {
    id: 1,
    value: "11 km",
    label: "total distance",
    context: "most people never ride past their own neighbourhood. you already have.",
  },
  {
    id: 2,
    value: "1d 16h",
    label: "total ride time",
    context: "that's more seat time than most riders log in a month.",
  },
  {
    id: 3,
    value: "2 trips",
    label: "rides logged",
    context: "every legend started with their first ride. yours already has two.",
  },
  {
    id: 4,
    value: "1 country",
    label: "territories claimed",
    context: "one country claimed. the map is still mostly grey. go change that.",
  },
];

export function TravelStatCards() {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-4">
        total of everything
      </p>
      {statCards.map((card) => (
        <div
          key={card.id}
          className="bg-white border border-[#E8E8E8] rounded-[16px] p-4 flex items-start gap-4"
        >
          {/* Left: Number and label */}
          <div className="flex-shrink-0">
            <p className="text-2xl font-bold text-[#0A0A0A]">{card.value}</p>
            <p className="text-xs text-[#888888] font-medium mt-1">{card.label}</p>
          </div>

          {/* Right: Contextual line */}
          <p className="text-xs text-[#888888] italic leading-relaxed pt-1.5">
            {card.context}
          </p>
        </div>
      ))}
    </div>
  );
}
