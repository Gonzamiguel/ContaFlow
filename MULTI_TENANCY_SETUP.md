# Guía de Configuración Multi-Tenancy

## ✅ Cambios Implementados

### 1. Base de Datos
- ✅ Agregada columna `user_id` a la tabla `clients`
- ✅ `user_id` es NOT NULL y referencia `auth.users(id)`
- ✅ Constraint único por usuario: `UNIQUE(user_id, cuit)` (mismo CUIT puede existir para diferentes usuarios)
- ✅ `processed_files` ya tenía `user_id`, ahora es NOT NULL
- ✅ `activity_log` ya tenía `user_id`, ahora es NOT NULL

### 2. Políticas RLS (Row Level Security)

#### Para `clients`:
- ✅ **SELECT**: Usuarios solo ven sus propios clientes (`user_id = auth.uid()`)
- ✅ **INSERT**: Usuarios solo pueden insertar con su propio `user_id`
- ✅ **UPDATE**: Usuarios solo pueden actualizar sus propios clientes
- ✅ **DELETE**: Usuarios solo pueden eliminar sus propios clientes
- ✅ **Admin Override**: Admin puede ver/gestionar todos los clientes

#### Para `processed_files`:
- ✅ **SELECT**: Usuarios solo ven sus propios archivos
- ✅ **INSERT**: Usuarios solo pueden insertar con su propio `user_id`
- ✅ **Admin Override**: Admin puede ver todos los archivos

#### Para `activity_log`:
- ✅ **SELECT**: Usuarios solo ven su propia actividad
- ✅ **INSERT**: Usuarios solo pueden insertar con su propio `user_id`
- ✅ **Admin Override**: Admin puede ver toda la actividad

### 3. Frontend
- ✅ `AdminPanel`: Filtra clientes por `user_id` del usuario actual
- ✅ `AdminPanel`: Asigna automáticamente `user_id` al crear clientes
- ✅ `AdminPanel`: Verifica `user_id` al editar/eliminar clientes
- ✅ `DashboardContent`: Filtra clientes por `user_id` del usuario actual
- ✅ `process-pdf API`: Verifica que el cliente pertenezca al usuario antes de procesar

## 📋 Pasos para Aplicar los Cambios

### Opción A: Instalación Nueva (Sin datos existentes)

1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta el contenido completo de `supabase/schema.sql`
3. Listo ✅

### Opción B: Migración (Con datos existentes)

1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta primero `supabase/migration_multi_tenancy.sql`
3. **IMPORTANTE**: Antes de ejecutar, decide qué hacer con los clientes existentes:
   - **Opción 1**: Asignarlos al admin (descomenta la línea en el script)
   - **Opción 2**: Eliminarlos si no son necesarios
4. Ejecuta el script
5. Verifica que no haya errores

## 🔒 Seguridad Implementada

### Nivel de Base de Datos (RLS)
- Las políticas RLS garantizan que incluso si alguien intenta hacer una consulta directa a la base de datos, solo verá sus propios datos.

### Nivel de Aplicación (Frontend)
- Todas las consultas filtran explícitamente por `user_id`
- Verificación adicional en la API antes de procesar archivos

### Doble Verificación
- RLS bloquea a nivel de base de datos
- Frontend filtra a nivel de aplicación
- Esto proporciona seguridad en capas

## 🧪 Cómo Probar

1. **Crear dos usuarios de prueba**:
   - Usuario A: `usuario1@test.com`
   - Usuario B: `usuario2@test.com`

2. **Como Usuario A**:
   - Crear cliente "Cliente A"
   - Verificar que solo ve "Cliente A"

3. **Como Usuario B**:
   - Crear cliente "Cliente B"
   - Verificar que solo ve "Cliente B"
   - Verificar que NO ve "Cliente A"

4. **Como Admin**:
   - Debe ver todos los clientes (A y B)

## ⚠️ Notas Importantes

1. **Admin Override**: El admin (`admin@contaflow.com`) puede ver todos los datos. Esto es intencional para gestión global.

2. **Migración de Datos**: Si tienes datos existentes, necesitas asignarlos manualmente a usuarios o eliminarlos.

3. **CUIT Único por Usuario**: Ahora el mismo CUIT puede existir para diferentes usuarios (útil para empresas con el mismo CUIT pero diferentes contadores).

4. **Cascading Deletes**: Si eliminas un usuario, se eliminan automáticamente sus clientes y archivos relacionados.

## 🔍 Verificación

Después de aplicar los cambios, verifica:

```sql
-- Verificar que RLS está activo
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('clients', 'processed_files', 'activity_log');

-- Verificar políticas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('clients', 'processed_files', 'activity_log');
```

## 📝 Próximos Pasos Sugeridos

1. Agregar auditoría de cambios (quién modificó qué y cuándo)
2. Implementar soft deletes (marcar como eliminado en lugar de borrar)
3. Agregar límites de uso por usuario (número de clientes, archivos, etc.)
4. Implementar roles más granulares (no solo admin/staff)

