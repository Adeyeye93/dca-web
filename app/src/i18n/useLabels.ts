import { useTranslations } from "next-intl";
import type { AccountStatus, AccountType } from "@/lib/api/auth";
import type { ConciergeDocumentType, ConciergeServiceStatus, ConciergeServiceType, ConciergeStatus, RelationshipToMember } from "@/lib/api/concierge";
import type { DependentRelationship } from "@/lib/api/family";
import type { EligibilityCategory, HumanitarianCaseStatus } from "@/lib/api/humanitarian";
import type { CareerReferralCategory, ResourceCategory } from "@/lib/api/immigrantEducation";
import type { OrganizationType } from "@/lib/api/organizations";
import type { RepatriationDocumentType, RepatriationReason, RepatriationStatus } from "@/lib/api/repatriation";

/**
 * Translated names for the API's status and category values. The API sends
 * codes ("under_review"); what members read comes from the Labels section
 * of the translation files.
 */
export function useLabels() {
  const t = useTranslations("Labels");
  return {
    accountType: (value: AccountType) => t(`accountType.${value}`),
    accountStatus: (value: AccountStatus) => t(`accountStatus.${value}`),
    accountStatusDescription: (value: AccountStatus) => t(`accountStatusDescription.${value}`),
    humanitarianStatus: (value: HumanitarianCaseStatus) => t(`humanitarianStatus.${value}`),
    repatriationStatus: (value: RepatriationStatus) => t(`repatriationStatus.${value}`),
    conciergeStatus: (value: ConciergeStatus) => t(`conciergeStatus.${value}`),
    serviceType: (value: ConciergeServiceType) => t(`serviceType.${value}`),
    serviceStatus: (value: ConciergeServiceStatus) => t(`serviceStatus.${value}`),
    conciergeRelationship: (value: RelationshipToMember) => t(`conciergeRelationship.${value}`),
    conciergeDocument: (value: ConciergeDocumentType) => t(`conciergeDocument.${value}`),
    repatriationReason: (value: RepatriationReason) => t(`repatriationReason.${value}`),
    repatriationDocument: (value: RepatriationDocumentType) => t(`repatriationDocument.${value}`),
    eligibility: (value: EligibilityCategory) => t(`eligibility.${value}`),
    resourceCategory: (value: ResourceCategory) => t(`resourceCategory.${value}`),
    careerCategory: (value: CareerReferralCategory) => t(`careerCategory.${value}`),
    dependentRelationship: (value: DependentRelationship) => t(`dependentRelationship.${value}`),
    orgType: (value: OrganizationType) => t(`orgType.${value}`),
    orgStatus: (value: "approved" | "pending" | "rejected") => t(`orgStatus.${value}`),
    requestType: (value: "humanitarian" | "repatriation") => t(`requestType.${value}`),
  };
}

export type Labels = ReturnType<typeof useLabels>;
