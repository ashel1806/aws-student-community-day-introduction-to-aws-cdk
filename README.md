# Introducción a AWS CDK - Demo de API Serverless

¡Bienvenido! Este proyecto es una demostración práctica diseñada para introducirte al mundo de **AWS CDK (Cloud Development Kit)**. Aprenderás cómo crear y desplegar una aplicación serverless completa usando infraestructura como código.

## 📋 Tabla de Contenidos

- [¿Qué es AWS CDK?](#qué-es-aws-cdk)
- [Arquitectura del Proyecto](#arquitectura-del-proyecto)
- [Servicios de AWS Utilizados](#servicios-de-aws-utilizados)
- [Constructs Personalizados en CDK](#constructs-personalizados-en-cdk)
- [Prerrequisitos](#prerrequisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Despliegue](#despliegue)
- [Uso de la API](#uso-de-la-api)
- [Comandos Útiles](#comandos-útiles)
- [Estructura del Proyecto](#estructura-del-proyecto)

## ¿Qué es AWS CDK?

**AWS CDK (Cloud Development Kit)** es un framework de desarrollo que te permite definir tu infraestructura de AWS usando lenguajes de programación familiares como TypeScript, Python, Java, C#, y Go. En lugar de escribir plantillas de CloudFormation manualmente, puedes usar código para crear y gestionar tus recursos de AWS de manera más intuitiva y reutilizable.

### Ventajas de AWS CDK

- ✅ **Código reutilizable**: Crea constructos que puedes compartir y reutilizar
- ✅ **Type safety**: El autocompletado y la verificación de tipos te ayudan a evitar errores
- ✅ **Abstracciones de alto nivel**: Constructos predefinidos que simplifican tareas comunes
- ✅ **Testing**: Puedes probar tu infraestructura como cualquier otro código
- ✅ **Familiar**: Usa lenguajes que ya conoces

## Arquitectura del Proyecto

Este proyecto implementa una **API REST serverless** simple para gestionar tareas (tasks). La arquitectura sigue un patrón serverless típico:

![Arquitectura del Proyecto](./docs/assets/images/diagram.png)

### Flujo de Datos

1. Un cliente realiza una petición `POST` al endpoint `/task` de API Gateway
2. API Gateway invoca la función Lambda `create-task`
3. La función Lambda procesa la petición, genera un ID único y guarda la tarea en DynamoDB
4. La función Lambda retorna una respuesta JSON con el resultado

## Servicios de AWS Utilizados

Este proyecto utiliza los siguientes servicios de AWS:

### 1. **AWS Lambda**

- **Función**: Ejecuta código sin gestionar servidores
- **Runtime**: Node.js 20.x
- **Arquitectura**: ARM64 (Graviton2) para mejor rendimiento y costo
- **Memoria**: 512 MB
- **Timeout**: 30 segundos

### 2. **API Gateway HTTP API**

- **Función**: Crea un endpoint HTTP para exponer la función Lambda
- **Tipo**: HTTP API (más económico y rápido que REST API)
- **Método**: POST en la ruta `/task`
- **Integración**: Integración directa con Lambda

### 3. **Amazon DynamoDB**

- **Función**: Base de datos NoSQL para almacenar las tareas
- **Clave primaria**: `id` (String)
- **Política de eliminación**: DESTROY (solo para desarrollo/demo)

## Constructs Personalizados en CDK

Uno de los conceptos más poderosos de AWS CDK es la capacidad de crear **constructs personalizados**. Un construct es una clase que encapsula uno o más recursos de AWS y su configuración, permitiéndote crear componentes reutilizables y modulares.

### ¿Qué es un Construct?

Un **construct** es la unidad básica de composición en CDK. Puede ser tan simple como un único recurso (como una tabla de DynamoDB) o tan complejo como una aplicación completa (como una API serverless con múltiples funciones Lambda).

### ¿Por qué son Útiles los Constructs Personalizados?

Los constructs personalizados ofrecen varios beneficios importantes:

1. **Reutilización**: Una vez que defines un patrón común (como API + Lambda + DynamoDB), puedes reutilizarlo en múltiples proyectos
2. **Abstracción**: Ocultas la complejidad de configurar múltiples recursos y expones una interfaz simple
3. **Mantenibilidad**: Si necesitas cambiar cómo se configuran los recursos, solo lo haces en un lugar
4. **Consistencia**: Aseguras que todos los recursos se configuren de la misma manera en todo tu proyecto
5. **Compartir conocimiento**: Puedes compartir constructs con tu equipo o la comunidad

### Nuestro Construct Personalizado: `LambdaApigwDynamoDb`

En este proyecto, hemos creado un construct personalizado llamado `LambdaApigwDynamoDb` que encapsula un patrón muy común en aplicaciones serverless:

**Patrón**: API Gateway HTTP API + Lambda Function + DynamoDB Table

Este construct está ubicado en `lib/resources/lambda-apigw-dynamodb.ts` y hace lo siguiente:

1. **Crea una tabla de DynamoDB** con una clave primaria `id` de tipo String
2. **Crea una función Lambda** con Node.js 20.x, arquitectura ARM64, y configuración optimizada
3. **Crea un API Gateway HTTP API** con un endpoint configurable
4. **Conecta todo**: Configura la integración entre API Gateway y Lambda, y otorga permisos a Lambda para escribir en DynamoDB

### ¿Cómo lo Usamos en el Proyecto?

En lugar de definir cada recurso individualmente en el stack, simplemente instanciamos nuestro construct personalizado:

```typescript
const myCustomConstruct = new LambdaApigwDynamoDb(this, "MyCustomConstruct", {
  apiName: "my-api",
  lambdaEntry: "src/lambdas/create-task.ts",
  lambdaName: "create-task-lambda-function",
  method: HttpMethod.POST,
  path: "/task",
  tableName: "task-table",
});
```

**¿Qué hace este código?**

- Crea todos los recursos necesarios (API, Lambda, DynamoDB) con una sola línea
- Configura automáticamente los permisos y las integraciones
- Aplica el `STAGE` a los nombres de los recursos para evitar conflictos
- Expone las propiedades públicas (`api`, `table`, `lambda`) para que puedas acceder a ellas después

### Ventajas en Este Proyecto

1. **Código más limpio**: El stack principal (`aws-student-community-day-introduction-to-aws-cdk-stack.ts`) tiene solo ~30 líneas en lugar de ~65
2. **Fácil de entender**: La intención es clara: "quiero una API que invoque una Lambda que escriba en DynamoDB"
3. **Fácil de extender**: Si necesitas agregar más endpoints, puedes crear otra instancia del construct o modificarlo
4. **Aprendizaje**: Verás cómo los constructs permiten crear abstracciones útiles

### Estructura del Construct

El construct `LambdaApigwDynamoDb` recibe las siguientes propiedades:

- `lambdaName`: Nombre de la función Lambda
- `lambdaEntry`: Ruta al archivo TypeScript de la función Lambda
- `tableName`: Nombre de la tabla de DynamoDB
- `apiName`: Nombre del API Gateway
- `path`: Ruta del endpoint (ej: `/task`)
- `method`: Método HTTP (GET, POST, PUT, DELETE, etc.)

Y expone tres propiedades públicas que puedes usar después:

- `api`: La instancia del API Gateway (para obtener el endpoint, por ejemplo)
- `table`: La instancia de la tabla DynamoDB
- `lambda`: La instancia de la función Lambda

### Ejemplo Práctico

Si quisieras agregar otro endpoint (por ejemplo, para listar tareas), podrías:

1. Crear otra función Lambda (`list-task.ts`)
2. Instanciar otro construct con una configuración diferente:

```typescript
const listTasksConstruct = new LambdaApigwDynamoDb(this, "ListTasksConstruct", {
  apiName: "my-api", // Mismo API, diferente endpoint
  lambdaEntry: "src/lambdas/list-task.ts",
  lambdaName: "list-task-lambda-function",
  method: HttpMethod.GET,
  path: "/tasks", // Diferente ruta
  tableName: "task-table", // Misma tabla
});
```

O mejor aún, podrías modificar el construct para soportar múltiples rutas en el mismo API Gateway. ¡Las posibilidades son infinitas!

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado lo siguiente:

### Software Requerido

1. **Node.js** (versión 20 o superior)

   ```bash
   node --version
   ```

2. **npm** (viene con Node.js)

   ```bash
   npm --version
   ```

3. **AWS CLI** (versión 2.x)

   ```bash
   aws --version
   ```

4. **AWS CDK CLI**
   ```bash
   npm install -g aws-cdk
   cdk --version
   ```

### Configuración de AWS

1. **Credenciales de AWS configuradas**

   ```bash
   aws configure
   ```

   Necesitarás:

   - AWS Access Key ID
   - AWS Secret Access Key
   - Región por defecto (ej: `us-east-1`)
   - Formato de salida (puedes dejar el predeterminado)

2. **Bootstrap de CDK** (solo la primera vez por cuenta/región)
   ```bash
   cdk bootstrap
   ```
   Este comando crea los recursos necesarios en tu cuenta de AWS para que CDK pueda desplegar stacks.

## Instalación

1. **Clona o descarga este proyecto**

2. **Instala las dependencias**

   ```bash
   npm install
   ```

## Configuración

El proyecto utiliza variables de entorno para la configuración. Crea un archivo `.env` en la raíz del proyecto:

```bash
# .env
STAGE=dev
```

**Variables de entorno:**

- `STAGE`: Define el ambiente (dev, staging, prod). Se usa para nombrar recursos y evitar conflictos.

## Despliegue

### 1. Verificar la configuración

Antes de desplegar, puedes revisar qué recursos se crearán:

```bash
# Ver el template de CloudFormation que se generará
npx cdk synth
```

### 2. Ver diferencias (opcional)

Si ya tienes un stack desplegado, puedes ver qué cambiará:

```bash
npx cdk diff
```

### 3. Desplegar el stack

```bash
npx cdk deploy
```

Durante el despliegue:

- CDK sintetizará el código TypeScript a una plantilla de CloudFormation
- Subirá los assets necesarios (código Lambda) a S3
- Creará o actualizará el stack en AWS
- Te mostrará el endpoint de la API al finalizar

**Nota**: La primera vez que despliegas, CDK te pedirá confirmación. Acepta para continuar.

### 4. Obtener el endpoint de la API

Después del despliegue, el endpoint se mostrará en la salida. También puedes encontrarlo en:

- La consola de AWS (API Gateway)
- Los outputs del stack de CloudFormation
- Ejecutando: `aws cloudformation describe-stacks --stack-name <nombre-del-stack>`

## Uso de la API

Una vez desplegado, puedes probar la API usando `curl` o cualquier cliente HTTP:

### Crear una tarea

```bash
curl -X POST https://<tu-api-endpoint>/task \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aprender AWS CDK",
    "description": "Completar este tutorial de introducción"
  }'
```

### Respuesta exitosa

```json
{
  "message": "Task with id <uuid> created successfully",
  "success": true
}
```

## Comandos Útiles

```bash
# Compilar TypeScript
npm run build

# Compilar en modo watch (recompila al cambiar archivos)
npm run watch

# Ejecutar tests
npm run test

# Sintetizar CloudFormation template
npx cdk synth

# Ver diferencias con el stack desplegado
npx cdk diff

# Desplegar el stack
npx cdk deploy

# Eliminar el stack (¡cuidado! esto borra todos los recursos)
npx cdk destroy

# Listar todos los stacks
npx cdk list
```

## Estructura del Proyecto

```
.
├── bin/
│   └── aws-student-community-day-introduction-to-aws-cdk.ts  # Punto de entrada de la app CDK
├── lib/
│   ├── aws-student-community-day-introduction-to-aws-cdk-stack.ts  # Definición del stack
│   ├── resources/
│   │   └── lambda-apigw-dynamodb.ts  # Construct personalizado
│   └── config/
│       └── index.ts  # Configuración del proyecto
├── src/
│   └── lambdas/
│       └── create-task.ts  # Código de la función Lambda
├── test/
│   └── aws-student-community-day-introduction-to-aws-cdk.test.ts  # Tests
├── cdk.json  # Configuración de CDK
├── package.json  # Dependencias del proyecto
├── tsconfig.json  # Configuración de TypeScript
└── README.md  # Este archivo
```

### Explicación de Archivos Clave

- **`bin/aws-student-community-day-introduction-to-aws-cdk.ts`**: Inicializa la aplicación CDK y crea el stack
- **`lib/aws-student-community-day-introduction-to-aws-cdk-stack.ts`**: Define el stack principal usando el construct personalizado
- **`lib/resources/lambda-apigw-dynamodb.ts`**: Construct personalizado que encapsula el patrón API Gateway + Lambda + DynamoDB
- **`src/lambdas/create-task.ts`**: Lógica de negocio de la función Lambda que crea tareas
- **`lib/config/index.ts`**: Maneja la configuración del proyecto (variables de entorno)

## Próximos Pasos

Ahora que has desplegado tu primera aplicación con AWS CDK, puedes:

1. **Explorar el código**: Revisa los archivos en `lib/` para entender cómo se definen los recursos
2. **Estudiar el construct personalizado**: Abre `lib/resources/lambda-apigw-dynamodb.ts` y entiende cómo encapsula múltiples recursos
3. **Modificar la Lambda**: Agrega validaciones o lógica adicional en `src/lambdas/create-task.ts`
4. **Agregar más endpoints**: Crea funciones para listar, actualizar o eliminar tareas usando el mismo construct
5. **Mejorar el construct**: Agrega nuevas funcionalidades como variables de entorno adicionales o configuraciones opcionales
6. **Aprender más**: Consulta la [documentación oficial de AWS CDK](https://docs.aws.amazon.com/cdk/)

## Limpieza

Para eliminar todos los recursos creados y evitar costos:

```bash
npx cdk destroy
```

**Importante**: Esto eliminará todos los recursos, incluyendo la tabla de DynamoDB y todos los datos almacenados.

## Recursos Adicionales

- [Documentación oficial de AWS CDK](https://docs.aws.amazon.com/cdk/)
- [Construct Hub](https://constructs.dev/) - Biblioteca de constructos reutilizables
- [Workshop de AWS CDK](https://cdkworkshop.com/)
- [Referencia de API de AWS CDK](https://docs.aws.amazon.com/cdk/api/v2/)

---

¡Feliz aprendizaje! 🚀
