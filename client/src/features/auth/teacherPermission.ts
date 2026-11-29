/**
 * Si el token de acceso lleva el permiso de profesor. Solo sirve para enseñar la pantalla adecuada:
 * quien de verdad lo comprueba (con la firma) es el servidor.
 */
export function hasTeacherPermission(token: string | undefined, permission: string): boolean {
  if (!permission) return true
  if (!token) return false
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(payload)) as { permissions?: unknown }
    return Array.isArray(claims.permissions) && claims.permissions.includes(permission)
  } catch {
    return false
  }
}
