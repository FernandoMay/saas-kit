# SaaS Foundation Kit

Fundación reutilizable para la cartera SaaS de FMF. TypeScript, **cero dependencias de runtime**, con tests propios.

## Módulos

| Módulo | Responsabilidad | Estado |
|---|---|---|
| `schema` | Definición tipada de entidades | ✅ v0.1 |
| `validation` | Validación compartida con errores explícitos | ✅ v0.1 |
| `crud` | Fachada CRUD validada sobre un repositorio inyectable | ✅ v0.1 |
| `fixtures` | Datos de prueba deterministas (PRNG con semilla) | ✅ v0.1 |
| `ui` | Componentes compartidos | 🔲 planificado (viven en las apps por ahora) |
| `auth` | Sesiones y permisos | 🔲 planificado |

## Uso

```bash
npm install github:FernandoMay/saas-kit#v0.1.0
```

```ts
import { defineSchema, makeCrud, createInMemoryRepository } from '@fernandomay/saas-kit';

const part = defineSchema({
  name: 'Part',
  fields: {
    name: { type: 'string', required: true, min: 3 },
    stock: { type: 'number', required: true }
  }
});

const crud = makeCrud(part, createInMemoryRepository());
await crud.create({ name: 'Bomba', stock: 3 });
```

## Decisiones de diseño

- Sin dependencias de runtime.
- `Repository` como contrato: Prisma (o memoria) se enchufa sin tocar la capa CRUD.
- Distribución por **tag de git** (`#v0.1.0`), nunca `main`: un cambio del kit no rompe los productos de golpe.
- Las apps consumidoras necesitan `transpilePackages: ['@fernandomay/saas-kit']` en `next.config` (el kit exporta TypeScript).
