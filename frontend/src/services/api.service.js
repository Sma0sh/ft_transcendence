
const API_BASE = '/api'
const USER_CACHE_KEY = 'selfUserCache'
const USER_CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes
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
}

export const getSelfUserCached = async (forceRefresh = false) => {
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

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }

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
      throw new Error(`Request failed: ${response.status}`)

    const data = await response.json()
    return data
  } catch (error){
    console.error('Failed to fetch data:', error)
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
    console.error('Failed to fetch workspaces:', error)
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
    console.error('Failed to fetch projects:', error)
  }
}

export const getSelfUser = async () => {
  try {
    const response = await fetch(`${API_BASE}/users/me/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error){
    console.error ('Failed to fetch self user:', error)
  }
}

export const getTasks = async () => {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    console.error ('Failed to fetch tasks:', error)
  }
}

export const getEnterprise = async () => {
  try {
    const response = await fetch(`${API_BASE}/enterprise`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  }catch(error){
    console.error ('Failed to fetch enterprise:', error)
  }
}

export const getEnterpriseById = async (id) => {
  try {
    const response = await fetch(`${API_BASE}/enterprise/${id}/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return data
  }catch(error){
    console.error ('Failed to fetch enterprise:', error)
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
    console.error ('Failed to fetch enterprise members:', error)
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
    console.error('Failed to fetch enterprise workspaces')
  }
}

export const getWorkspaceById = async (workspaceId) => {
  try {
    const response = await fetch(`${API_BASE}/workspaces/${workspaceId}/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return data
  }catch(error){
    console.error ('Failed to fetch workspace:', error)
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
    console.error ('Failed to fetch workspace members:', error)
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
    console.error('Failed to fetch workspace projects')
  }
}

export const getProjectById = async (projectId) => {
  try {
    const response = await fetch(`${API_BASE}/projects/${projectId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return data
  }catch(error){
    console.error ('Failed to fetch project:', error)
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
    console.error ('Failed to fetch project members:', error)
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
    console.error('Failed to fetch project tasks')
  }
}

export const getTaskById = async (taskId) => {
  try {
    const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return data
  }catch(error){
    console.error ('Failed to fetch task:', error)
  }
}

export const getUserById = async (userId) => {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })
    if (!response.ok){
      throw new Error(`Request failed: $(response.status)`)
    }
    const data = await response.json()
    return data
  }catch(error){
    console.error ('Failed to fetch user:', error)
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
    console.error(`Failed to fetch ${endpoint}:`, error)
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
    enterprises,
    workspaces,
    projects,
    tasks,
  ] = await Promise.all([
    getMembershipList('enterprise_members', userId),
    getMembershipList('workspace_members', userId),
    getMembershipList('project_members', userId),
    getEnterprise(),
    getWorkspaces(),
    getProjects(),
    getTasks()
  ])

  const enterpriseRoles = new Map(
    ensureArray(enterpriseMemberships)
      .map((member) => [extractId(member?.enterprise), member?.role ?? null])
      .filter(([id]) => id)
  )

  const workspaceRoles = new Map(
    ensureArray(workspaceMemberships)
      .map((member) => [extractId(member?.workspace), member?.role ?? null])
      .filter(([id]) => id)
  )

  const projectRoles = new Map(
    ensureArray(projectMemberships)
      .map((member) => [extractId(member?.project), member?.role ?? null])
      .filter(([id]) => id)
  )

  return {
    enterprises: ensureArray(enterprises)
      .map((obj) => {
        const id = extractId(obj)
        return {
          id,
          name: extractName(obj),
          role: enterpriseRoles.get(id) ?? null,
        }
      })
      .filter((item) => item.id),
    workspaces: ensureArray(workspaces)
      .map((obj) => {
        const id = extractId(obj)
        return {
          id,
          name: extractName(obj),
          role: workspaceRoles.get(id) ?? null,
          enterpriseId: extractId(obj?.enterprise),
        }
      })
      .filter((item) => item.id),
    projects: ensureArray(projects)
      .map((obj) => {
        const id = extractId(obj)
        const workspace = typeof obj === 'object' ? obj?.workspace : null
        return {
          id,
          name: extractName(obj),
          role: projectRoles.get(id) ?? null,
          workspaceId: extractId(workspace),
          enterpriseId: typeof workspace === 'object'
            ? extractId(workspace?.enterprise)
            : null,
        }
      })
      .filter((item) => item.id),
    tasks: ensureArray(tasks)
      .map((obj) => {
        const project = obj?.project
        const workspace = typeof project === 'object' ? project?.workspace : null
        return {
          id: extractId(obj),
          name: obj?.name ?? '',
          projectId: extractId(project),
          workspaceId: extractId(workspace),
          enterpriseId: typeof workspace === 'object'
            ? extractId(workspace?.enterprise)
            : null,
        }
      })
      .filter((item) => item.id)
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
    console.error("Failed to fetch users:", error);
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
    console.error("Failed to fetch comments:", error);
    return [];
  }
}
// const response = await fetch("https://example.org/post", {
//   method: "POST",
//   body: JSON.stringify({ username: "example" }),
//   // …
// });