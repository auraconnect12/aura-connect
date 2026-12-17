export type JobDepartment =
	| "Customer Experience"
	| "Technical Support"
	| "Quality Assurance"
	| "Sales & SDR"
	| "Back-Office Ops"
	| "Operations Leadership"
	| (string & {});

export type JobHub = "Remote" | "UK & EMEA" | "Americas" | "APAC & Gulf" | (string & {});

export type WorkModel = "On-Site" | "Hybrid" | "Remote" | (string & {});

export type ShiftSchedule =
	| "Day Shift"
	| "Rotational Shift"
	| "24/7 Follow-the-Sun"
	| (string & {});

export type JobStatus = "published" | "paused" | "closed" | (string & {});

export interface JobPosting {
	id: string;
	slug: string;
	number: string;
	title: string;
	department: JobDepartment;
	hub: JobHub;
	workModel: WorkModel;
	shift: ShiftSchedule;
	experienceBand: string;
	employmentType: "Full-Time" | "Contract" | (string & {});
	compensationRange: string;
	status: JobStatus;
	summary: string;
	overview: string;
	responsibilities: string[];
	requirements: string[];
	benefits: string[];
	screeningQuestions: string[];
	postedAt: string;
}

export type ApplicationStatus =
	| "New"
	| "Screening"
	| "Interview"
	| "Offer"
	| "Rejected";

export interface JobApplicationRecord {
	id: string;
	referenceCode: string;
	jobSlug: string;
	jobTitle: string;
	department: string;
	hub: string;
	fullName: string;
	email: string;
	phone: string;
	currentCity: string;
	yearsExperience: string;
	shiftPreference: string;
	linkedinUrl?: string;
	resumeFileName: string;
	resumeMimeType: string;
	resumeSizeBytes: number;
	resumeUrl: string;
	screeningAnswers: { question: string; answer: string }[];
	notes?: string;
	status: ApplicationStatus;
	submittedAt: string;
}

export interface IndustryBlueprint {
	id: string;
	slug: string;
	number: string;
	title: string;
	tagline: string;
	heroHeadline: string;
	overview: string;
	complianceStandards: string[];
	keyMetrics: { value: string; label: string }[];
	workflows: { title: string; detail: string; slaTarget: string }[];
	recommendedServices: string[];
	deploymentWindow: string;
}

export interface CaseStudyRecord {
	id: string;
	slug: string;
	number: string;
	company: string;
	industry: string;
	practice: string;
	title: string;
	summary: string;
	headlineStat: string;
	headlineLabel: string;
	deploymentTime: string;
	podSize: string;
	challenge: string;
	solutionArchitecture: string;
	beforeAfterMetrics: {
		metric: string;
		before: string;
		after: string;
		delta: string;
	}[];
	quote: string;
	author: string;
	role: string;
}

export type BlogCategory =
	| "CX Strategy"
	| "Workforce & QA"
	| "Compliance"
	| "BPO Economics"
	| (string & {});

export type PostStatus = "published" | "draft" | (string & {});

export interface BlogPostRecord {
	id: string;
	slug: string;
	title: string;
	category: BlogCategory;
	status: PostStatus;
	featured: boolean;
	excerpt: string;
	coverImage: string;
	readTimeMinutes: number;
	authorName: string;
	authorRole: string;
	publishedAt: string;
	keyTakeaways: string[];
	sections: {
		heading: string;
		paragraphs: string[];
	}[];
}

