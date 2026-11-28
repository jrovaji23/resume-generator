import {apiClient} from '@/api/client'
import type { SelectOption } from "@/types/app.ts";


export const listItemsApi = {
    getPositionsList: () => apiClient.get<SelectOption[]>('/positions'),
    getSkillsList: () => apiClient.get<SelectOption[]>('/skills'),
}
