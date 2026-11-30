import type { ContextType } from '../../ddd/ContextType.ts'
import { xmdstorageAssetTagCreateRequestSchema, xmdstorageAssetTagUpdateRequestSchema } from './contract.ts'
import { XmdstorageUsecase } from './XmdstorageUsecase.ts'

const storage = new XmdstorageUsecase()
type Editable = { name: string, description: string, order: number }

export function createTag(data: Partial<Editable> & { company_organization_uuid: string }, context: ContextType) {
  return storage.createAssetTagByAdmin(xmdstorageAssetTagCreateRequestSchema.parse({ formData: data }), context)
}

export function updateTag(current: Editable & { id: number }, patch: Partial<Editable>, context: ContextType) {
  const { name, description, order } = current
  const request = xmdstorageAssetTagUpdateRequestSchema.parse({
    id: current.id,
    formData: { name, description, order, ...patch },
  })
  return storage.updateAssetTagByAdmin(request, context)
}

export function deleteTag(current: { id: number }, context: ContextType) {
  return storage.deleteAssetTagByAdmin({ id: current.id }, context)
}
