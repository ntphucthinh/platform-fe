import { AppResource } from "@/constants/resources";
import { useSelect } from "@refinedev/core";
import type { BaseOption } from "@refinedev/core";

export interface IFinanceMemberSelectionItem {
  id: number;
  name: string;
}

type Props = {
  enabled?: boolean;
};

export interface IUseFinanceMemberSelectionReturn {
  financeMembersSelections: BaseOption[];
  data: IFinanceMemberSelectionItem[];
  isLoading: boolean;
  refetch: () => Promise<unknown>;
}

export const useFinanceMemberSelection = (
  props?: Props,
): IUseFinanceMemberSelectionReturn => {
  const { options: financeMembersSelections, query } =
    useSelect<IFinanceMemberSelectionItem>({
      resource: AppResource.SelectionsFinanceMembers,
      optionLabel: "name",
      optionValue: "id",
      pagination: {
        mode: "off",
      },
      queryOptions: {
        enabled: props?.enabled ?? true,
      },
    });

  return {
    financeMembersSelections,
    data: (query.data?.data ?? []) as IFinanceMemberSelectionItem[],
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
};
