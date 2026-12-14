import {
	DEFAULT_SERVICES,
	type BpoServiceRecord,
	type ServiceCategory,
} from "@workspace/db/defaults";

export type { ServiceCategory };
export type BpoService = BpoServiceRecord;

export const BPO_SERVICES_CATALOG: BpoService[] = DEFAULT_SERVICES;

export function getServiceById(id: string): BpoService | undefined {
	return BPO_SERVICES_CATALOG.find((service) => service.id === id);
}
