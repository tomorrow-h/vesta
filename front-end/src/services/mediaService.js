import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

export const mediaService = {
    uploadImage(file, kind) {
        const data = new FormData()
        data.append('image', file)
        data.append('kind', kind)

        return apiRequest(API_ENDPOINTS.ADMIN.UPLOADS.IMAGE, {
            method: 'POST',
            body: data,
        })
    },
}
