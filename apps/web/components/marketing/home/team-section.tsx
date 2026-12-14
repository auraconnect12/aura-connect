import { Team02, type TeamMember } from "@/components/ui/team-02";

export function TeamSection({
	members,
	eyebrow,
	headline,
	subtext,
}: {
	members?: TeamMember[];
	eyebrow?: string;
	headline?: string;
	subtext?: string;
}) {
	return (
		<Team02
			team={members && members.length > 0 ? members : undefined}
			eyebrow={eyebrow}
			headline={headline}
			subtext={subtext}
		/>
	);
}

export default TeamSection;
