// The single import point for every page. Right now it re-exports the in-browser mock.
// In the backend-integration phase this file switches to Axios calls against Django
// (controlled by VITE_USE_MOCK) without touching any page component.
import * as mock from './mockApi'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const api = mock
export default api
