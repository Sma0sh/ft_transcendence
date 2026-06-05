import Priority from "../components/layout/priority/Priority";

const API_BASE = '/api'
const USER_CACHE_KEY = 'selfUserCache'
const USER_CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes
const REFRESH_INTERVAL_MS = 4 * 60 * 1000;
let selfUserInFlight = null

export const saveCachedUser = (user) => {
  if (!user) return
  const payload = {
    data: user,
    ts: Date.now(),
  }
  localStorage.setItem(USER_CACHE_KEY, JSON.stringify(payload))
}

export const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.data || !parsed.ts) return null
    if (Date.now() - parsed.ts > USER_CACHE_TTL_MS) return null
    return parsed.data
  } catch {
    return null
  }
}

export const clearCachedUser = () => {
  localStorage.removeItem(USER_CACHE_KEY)
  localStorage.removeItem('refreshToken')
}

export const refreshAccessToken = async (onFailure) => {
  const refresh = localStorage.getItem('refreshToken')
  if (!refresh) return null

  const res = await fetch(`${API_BASE}/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })

  if (!res.ok) {
    clearToken()
    clearCachedUser()
    onFailure?.()
    return null
  }

  const data = await res.json()
  localStorage.setItem('authToken', data.access)
  return data.access
}

export const getSelfUserCached = async (forceRefresh = true) => {
  if (forceRefresh) {
    const fresh = await getSelfUser()
    if (fresh) saveCachedUser(fresh)
    return fresh
  }

  if (!forceRefresh) {
    const cached = readCachedUser()
    if (cached) return cached
  }

  if (selfUserInFlight) return selfUserInFlight

  selfUserInFlight = (async () => {
    const fresh = await getSelfUser()
    if (fresh) saveCachedUser(fresh)
    return fresh
  })()

  try {
    return await selfUserInFlight
  } finally {
    selfUserInFlight = null
  }
}

// Store token in localStorage
export const setToken = (access, refresh) => {
  localStorage.setItem('authToken', access)
  localStorage.setItem('refreshToken', refresh)
}

export const getToken = () => {
  return localStorage.getItem('authToken')
}

export const clearToken = () => {
  localStorage.removeItem('authToken')
}

// export const getAuthHeaders = () => {
//   const token = getToken()
//   const headers = { 'Content-Type': 'application/json' }

//   if (token) {
//     headers['Authorization'] = `Bearer ${token}`
//   }

//   return headers
// }

export const getAuthHeaders = (isFormData = false) => {
  const token = getToken()
  const headers = {}

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  return headers
}

export const getValueFromLink = async (link) => {
  try {
    const response = await fetch(link, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    if (!response.ok)
      return null 

    return await response.json()
  } catch (error){
    return null
  }
}

// Get all workspaces for current user
export const getWorkspaces = async () => {
  try {
    const response = await fetch(`${API_BASE}/workspaces/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`)
    }

    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  } catch (error) {
    // console.error('Failed to fetch workspaces:', error)
    throw error
  }
}

export const getProjects = async () => {
  try {
    const response = await fetch(`${API_BASE}/projects/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`)
    }

    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  } catch (error) {
    // console.error('Failed to fetch projects:', error)
    throw error
  }
}

export const getSelfUser = async () => {
  try {
    const response = await fetch(`${API_BASE}/users/me/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok) {
      if ([401, 403, 404, 500].includes(response.status)) {
        clearToken()
        clearCachedUser()
        localStorage.removeItem('user')
        window.location.href = '/'
        return null
      }
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error){
    // console.error ('Failed to fetch self user:', error)
    throw error
  }
}

export const getTasks = async () => {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    // console.error ('Failed to fetch tasks:', error)
    throw error
  }
}

export const getFriends = async () => {
  try {
    const response = await fetch(`${API_BASE}/users/getFriends/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    //console.log(data)
    return Array.isArray(data.success) ? data.success : []
  }catch(error){
    // colsole.error ('Failed to fetch friends:', error)
    throw error
  }
}

export const getEnterprise = async () => {
  try {
    const response = await fetch(`${API_BASE}/enterprise`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    // colsole.error ('Failed to fetch enterprise:', error)
    throw error
  }
}

export const getEnterpriseById = async (id) => {
  try {
    const response = await fetch(`${API_BASE}/enterprise/${id}/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  }catch(error){
    // colsole.error ('Failed to fetch enterprise:', error)
    throw error
  }
}

export const getEnterpriseMembersByEnterpriseId = async (enterpriseId) => {
  try {
    const response = await fetch(`${API_BASE}/enterprise_members/?enterprise=${enterpriseId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    // colsole.error ('Failed to fetch enterprise members:', error)
    throw error
  }
}

export const getEnterpriseWorkspacesByEnterpriseID = async(enterpriseId) => {
  try {
    const response = await fetch(`${API_BASE}/workspaces/?enterprise=${enterpriseId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok)
        throw new Error(`Rquest failed: ${response.status}`)
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch (error){
    // colsole.error('Failed to fetch enterprise workspaces')
    throw error
  }
}

export const getWorkspaceById = async (workspaceId) => {
  try {
    const response = await fetch(`${API_BASE}/workspaces/${workspaceId}/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  }catch(error){
    // colsole.error ('Failed to fetch workspace:', error)
    throw error
  }
}

export const getWorkspaceMembersByWorkspaceId = async (workspaceId) => {
  try {
    const response = await fetch(`${API_BASE}/workspace_members/?workspace=${workspaceId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    // colsole.error ('Failed to fetch workspace members:', error)
    throw error
  }
}

export const getWorkspaceProjectsByWorkspaceID = async(workspaceId) => {
  try {
    const response = await fetch(`${API_BASE}/projects/?workspace=${workspaceId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok)
        throw new Error(`Rquest failed: ${response.status}`)
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch (error){
    // colsole.error('Failed to fetch workspace projects')
    throw error
  }
}

export const getProjectById = async (projectId) => {
  try {
    const response = await fetch(`${API_BASE}/projects/${projectId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  }catch(error){
    // colsole.error ('Failed to fetch project:', error)
    throw error
  }
}

export const getProjectMembersByProjectId = async (projectId) => {
  try {
    const response = await fetch(`${API_BASE}/project_members/?project=${projectId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    // colsole.error ('Failed to fetch project members:', error)
    throw error
  }
}

export const getProjectTasksByProjectID = async(projectId) => {
  try {
    const response = await fetch(`${API_BASE}/tasks/?project=${projectId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok)
        throw new Error(`Rquest failed: ${response.status}`)
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch (error){
    // colsole.error('Failed to fetch project tasks')
    throw error
  }
}

export const getTaskById = async (taskId) => {
  try {
    const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  }catch(error){
    if (error.message?.includes('404')) {
        throw error
    }
    // colsole.error ('Failed to fetch task:', error)
    throw error
  }
}

export const getUserById = async (userId) => {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  }catch(error){
    // colsole.error ('Failed to fetch user:', error)
    throw error
  }
}

const getMembershipList = async (endpoint, userId) => {
  try {
    const response = await fetch(`${API_BASE}/${endpoint}/?user=${userId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  } catch (error) {
    // colsole.error(`Failed to fetch ${endpoint}:`, error)
    return []
  }
}

export const extractId = (value) => {
  if (value == null) return null
  if (typeof value === 'number') return value
  if (typeof value === 'object') {
    return typeof value.id === 'number' ? value.id : null
  }
  if (typeof value === 'string') {
    const match = value.match(/\/(\d+)\/?$/)
    return match ? Number(match[1]) : null
  }
  return null
}

const extractName = (value) => {
  if (value && typeof value === 'object' && typeof value.name === 'string') {
    return value.name
  }
  return ''
}

const ensureArray = (value) => (Array.isArray(value) ? value : [])

export const getUserContextLists = async (userId) => {
  if (!userId) {
    return {
      enterprises: [],
      workspaces: [],
      projects: [],
      tasks: [],
    }
  }

  const [
    enterpriseMemberships,
    workspaceMemberships,
    projectMemberships,
    tasks,
    friends,
  ] = await Promise.all([
    getMembershipList('enterprise_members', userId),
    getMembershipList('workspace_members', userId),
    getMembershipList('project_members', userId),
    getTasks(),
    getFriends()
  ])

  const enterpriseItems = ensureArray(enterpriseMemberships).map((member) => {
      const enterprise = member?.enterprise
      return {
        id: extractId(enterprise),
        name: extractName(enterprise),
        role: member?.role ?? null,
      }
    })

  const workspaceItems = ensureArray(workspaceMemberships).map((member) => {
      const workspace = member?.workspace
      return {
        id: extractId(workspace),
        name: extractName(workspace),
        role: member?.role ?? null,
        enterpriseId: extractId(workspace?.enterprise),
      }
    })

  const projectItems = ensureArray(projectMemberships).map((member) => {
      const project = member?.project
      const workspace = typeof project === 'object' ? project?.workspace : null
      return {
        id: extractId(project),
        name: extractName(project),
        role: member?.role ?? null,
        workspaceId: extractId(workspace),
        enterpriseId: typeof workspace === 'object'
          ? extractId(workspace?.enterprise)
          : null,
      }
    })

  const allowedProjectIds = new Set(projectItems.map((item) => item.id))
  const friendsItems = ensureArray(friends).map((friend) => {
    const name = typeof friend === 'object' 
      ? [friend?.first_name, friend?.last_name].filter(Boolean).join(' ') || friend?.name || ''
      : ''
    return {
      id: extractId(friend),
      name: name,
    }
  })

  return {
    enterprises: enterpriseItems,
    workspaces: workspaceItems,
    projects: projectItems,
    tasks: ensureArray(tasks)
      .map((obj) => {
        const project = obj?.project
        const workspace = typeof project === 'object' ? project?.workspace : null
        return {
          id: extractId(obj),
          name: obj?.name ?? '',
          created_by: extractId(obj?.created_by),
          assigned_to: ensureArray(obj?.assigned_to).map(user => extractId(user)),
          projectId: extractId(project),
          workspaceId: extractId(workspace),
          enterpriseId: typeof workspace === 'object'
            ? extractId(workspace?.enterprise)
            : null,
          priority: obj?.priority ?? null,
        }
      })
      .filter((item) => item.id && allowedProjectIds.has(item.projectId)),
      friends: friendsItems
  }
}

//GETS ALL USERS
export const getAllUsers = async () => {
  try {
    const response = await fetch(`${API_BASE}/users/`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    // colsole.error("Failed to fetch users:", error);
    return [];
  }
}
//get all coments related to task
export const getCommentsByTaskId = async (taskId) => {
try {
    const response = await fetch(`${API_BASE}/tasks_comments/?task=${taskId}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    return await response.json();

  } catch (error) {
    // colsole.error("Failed to fetch comments:", error);
    return [];
  }
}
export const googleLoginService = async (accessToken) => {
  const response = await fetch('/api/google-login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: accessToken })
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Google login failed')

  if (data.token) setToken(data.token, data.refresh)
  if (data.user) {
    const contextLists = await getUserContextLists(data.user.id)
    const sessionUser = 
    { 
      ...data.user, 
      contextLists, 
      isSetup: contextLists.enterprises.length !== 0
    }
    localStorage.setItem('user', JSON.stringify(sessionUser))
    saveCachedUser(sessionUser)
  }
  return data
}


// const response = await fetch("https://example.org/post", {
//   method: "POST",
//   body: JSON.stringify({ username: "example" }),
//   // …
// });