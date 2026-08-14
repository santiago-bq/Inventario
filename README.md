# Inventario
Un inventario que se conecta con oracle y utiliza un sistema CRUD, ademas utiliza lenguajes como java 17, html, typescript y css

# Inventario

Aplicación web de gestión de inventario desarrollada con:

- **Frontend:** Angular + TypeScript + Bootstrap
- **Backend:** Java + Spring Boot + Spring Data JPA
- **Base de datos:** Oracle Database 21c XE
- **Gráficos:** Chart.js + ng2-charts
- **Exportación Excel:** SheetJS (`xlsx`)

El proyecto permite:

- Registrar productos.
- Consultar productos.
- Buscar por diferentes campos.
- Paginar el inventario.
- Ver detalles en una modal.
- Editar productos.
- Eliminar productos con confirmación.
- Gestionar categorías.
- Exportar a Excel.
- Exportar una o varias categorías.
- Mostrar estadísticas.
- Mostrar un gráfico de productos por categoría.
- Presentar una Landing Page pública.
- Utilizar un panel interno con Navbar y Sidebar.

---

# 0. IMPORTANTE: ¿QUÉ NECESITO PARA EJECUTARLO?

Este proyecto NO funciona solamente abriendo el frontend.

Necesitas tener funcionando estas **3 partes al mismo tiempo**:

```text
Oracle Database
       ↓
Spring Boot Backend
       ↓
Angular Frontend
```

Si falta cualquiera de las tres, el sistema completo no funcionará.

La aplicación utiliza:

```text
Oracle      → guarda los datos
Spring Boot → proporciona la API
Angular     → muestra la interfaz
```

---

# 1. INSTALAR TODO DESDE CERO

Si estás usando una computadora nueva, instala en este orden:

## 1.1 Visual Studio Code

Se recomienda tener un editor de código como Visual Studio Code.

No es obligatorio para ejecutar el backend/frontend, pero es el editor recomendado para trabajar con los archivos del proyecto.

---

## 1.2 Git

Git no es obligatorio si recibes el proyecto como ZIP, pero es recomendable si el proyecto está en GitHub.

Comprueba si está instalado:

```cmd
git --version
```

---

## 1.3 Java JDK

El backend de Spring Boot necesita Java.

Instala un **JDK**, no solamente un JRE.

Comprueba:

```cmd
java -version
```

También puedes comprobar el compilador:

```cmd
javac -version
```

Si alguno de estos comandos no funciona, Java no está correctamente configurado en el `PATH`.

El proyecto debe ejecutarse con una versión de Java compatible con el `pom.xml`.

> Recomendación: usa JDK 17 o superior si el `pom.xml` del proyecto lo permite.

---

## 1.4 Node.js y npm

Angular necesita Node.js y npm.

Comprueba:

```cmd
node -v
```

y:

```cmd
npm -v
```

Angular utiliza Node.js y npm para instalar y ejecutar las herramientas del frontend. citeturn538609search7turn538609search10

Instala una versión LTS compatible con la versión de Angular del proyecto.

---

## 1.5 Angular CLI

Después de instalar Node.js:

```cmd
npm install -g @angular/cli
```

Comprueba:

```cmd
ng version
```

La documentación de Angular utiliza este mismo comando para instalar Angular CLI. citeturn538609search7

**No ejecutes `ng new`** para instalar este proyecto.

`ng new` crea un proyecto Angular nuevo; aquí solamente vamos a ejecutar el proyecto existente.

---

# 2. INSTALAR ORACLE DATABASE 21c XE

Esta es la parte más importante porque el backend depende de Oracle.

El proyecto utiliza:

```text
Oracle Database 21c XE
```

Para Windows existe un instalador oficial de Oracle Database XE 21c. Oracle indica que para instalarlo en Windows debes utilizar una cuenta con permisos de administrador y ejecutar `setup.exe` después de extraer el ZIP. citeturn538609search2turn538609search5

## 2.1 Descargar Oracle

Utiliza la página oficial de Oracle Database 21c XE:

https://www.oracle.com/database/technologies/xe-downloads.html

Para Windows necesitas el paquete:

```text
OracleXE213_Win64.zip
```

Oracle publica oficialmente el instalador de Oracle Database 21c XE para Windows. citeturn538609search12

---

## 2.2 Instalar Oracle

Después de descargar:

1. Extrae el ZIP.
2. Entra en la carpeta extraída.
3. Busca:

```text
setup.exe
```

4. Ejecuta `setup.exe` como administrador.
5. Sigue el instalador.
6. Cuando solicite una contraseña, establece una contraseña que recuerdes.
7. Finaliza la instalación.

Oracle indica que el instalador de XE crea el SID `XE` y configura la base de datos durante la instalación. citeturn538609search2

---

# 3. COMPROBAR QUE ORACLE ESTÁ FUNCIONANDO

Después de instalar Oracle, abre una nueva ventana de CMD.

Prueba:

```cmd
sqlplus / as sysdba
```

Si SQL*Plus responde con algo parecido a:

```text
SQL>
```

Oracle está disponible.

También puedes comprobar el listener con:

```cmd
lsnrctl status
```

Oracle documenta que el servicio de la base de datos debe estar iniciado y que la base de datos debe estar abierta para poder utilizarla. citeturn538609search6

---

# 4. CONECTARSE AL PDB DEL PROYECTO

El proyecto utiliza el servicio:

```text
XEPDB1
```

En SQL*Plus:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
```

Después:

```sql
SHOW CON_NAME;
```

Debe aparecer:

```text
XEPDB1
```

---

# 5. CREAR EL USUARIO PROPIO DEL PROYECTO

IMPORTANTE:

**No queremos que otra persona utilice tu usuario personal de Oracle.**

El proyecto incluye una carpeta:

```text
database/
```

con scripts SQL.

La estructura será:

```text
database/
├── 01_create_user.sql
├── 02_verify_connection.sql
└── README.md
```

---

## 5.1 Abrir el script

Abre:

```text
database/01_create_user.sql
```

Encontrarás:

```sql
CREATE USER INVENTARIO_APP
IDENTIFIED BY CAMBIAR_ESTA_PASSWORD
```

Cambia:

```text
CAMBIAR_ESTA_PASSWORD
```

por una contraseña elegida por la persona que instala el sistema.

Por ejemplo:

```sql
CREATE USER INVENTARIO_APP
IDENTIFIED BY MiPasswordSegura
```

No uses una contraseña real de tu cuenta personal.

---

# 6. EJECUTAR EL SCRIPT DE BASE DE DATOS

Abre CMD:

```cmd
sqlplus / as sysdba
```

Cambia al PDB:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
```

Después ejecuta el archivo.

Ejemplo:

```sql
@C:\Users\TuUsuario\Downloads\Inventario\database\01_create_user.sql
```

**Cambia la ruta por la ubicación real del proyecto.**

El script crea:

```text
Usuario:
INVENTARIO_APP
```

y le asigna los permisos necesarios para conectarse y crear las tablas que Hibernate necesite.

---

# 7. VERIFICAR EL USUARIO

Después de ejecutar el script:

```sql
SELECT USERNAME, ACCOUNT_STATUS
FROM DBA_USERS
WHERE USERNAME = 'INVENTARIO_APP';
```

Deberías obtener algo parecido a:

```text
INVENTARIO_APP    OPEN
```

---

# 8. PROBAR LA CONEXIÓN DEL USUARIO

Sal de SQL*Plus:

```sql
EXIT
```

Ahora:

```cmd
sqlplus INVENTARIO_APP/TU_PASSWORD@localhost:1521/XEPDB1
```

Después:

```sql
SELECT USER FROM DUAL;
```

Debe devolver:

```text
INVENTARIO_APP
```

También puedes ejecutar:

```sql
@C:\RUTA\DEL\PROYECTO\database\02_verify_connection.sql
```

---

# 9. ¿TENGO QUE CREAR LA TABLA PRODUCTOS MANUALMENTE?

No para la configuración normal de este proyecto.

El backend utiliza JPA/Hibernate y actualmente está configurado con:

```properties
spring.jpa.hibernate.ddl-auto=update
```

Esto permite que Hibernate cree o actualice las tablas necesarias basándose en las entidades JPA al iniciar el backend.

Por eso el proceso es:

```text
Crear usuario Oracle
       ↓
Configurar credenciales
       ↓
Iniciar Spring Boot
       ↓
Hibernate
       ↓
Crear/actualizar tablas
```

No es necesario entregar a cada usuario un enorme script `CREATE TABLE PRODUCTOS` si se mantiene esta configuración.

---

# 10. CONFIGURAR EL BACKEND

Busca:

```text
inventario-backend/
└── src/
    └── main/
        └── resources/
            └── application.properties
```

Configura:

```properties
spring.datasource.url=jdbc:oracle:thin:@localhost:1521/XEPDB1
spring.datasource.username=INVENTARIO_APP
spring.datasource.password=TU_PASSWORD
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Cambia:

```text
TU_PASSWORD
```

por la contraseña que acabas de elegir.

---

# 11. NUNCA SUBIR LA CONTRASEÑA A GITHUB

No publiques:

```properties
spring.datasource.password=MiPasswordSegura
```

con una contraseña real.

Para un proyecto compartido, lo recomendable es configurar las credenciales mediante variables de entorno o un archivo de configuración local ignorado por Git.

---

# 12. INSTALAR LAS DEPENDENCIAS DEL BACKEND

Abre CMD.

Ve a la carpeta donde está `pom.xml`:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-backend
```

Comprueba:

```cmd
dir
```

Debe aparecer:

```text
pom.xml
```

### Si el proyecto tiene `mvnw.cmd`

No necesitas instalar Maven globalmente.

Ejecuta:

```cmd
mvnw.cmd clean install
```

Si quieres ejecutar directamente:

```cmd
mvnw.cmd spring-boot:run
```

### Si tienes Maven instalado

Comprueba:

```cmd
mvn -version
```

Después:

```cmd
mvn clean install
```

y:

```cmd
mvn spring-boot:run
```

---

# 13. INICIAR EL BACKEND

Ejecuta:

```cmd
mvnw.cmd spring-boot:run
```

o:

```cmd
mvn spring-boot:run
```

Cuando termine de arrancar, el backend estará normalmente disponible en:

```text
http://localhost:8080
```

**No cierres esta ventana de CMD.**

El backend debe permanecer ejecutándose mientras utilizas el frontend.

---

# 14. INSTALAR EL FRONTEND

Abre una **segunda ventana de CMD**.

Ve a:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-frontend
```

Comprueba:

```cmd
dir
```

Debe aparecer:

```text
package.json
```

---

# 15. INSTALAR LAS DEPENDENCIAS DE ANGULAR

Ejecuta:

```cmd
npm install
```

Este comando lee `package.json` e instala las dependencias necesarias.

Después de instalar, el proyecto tendrá sus dependencias dentro de:

```text
node_modules/
```

No es necesario copiar `node_modules` al repositorio.

---

# 16. DEPENDENCIAS IMPORTANTES DEL FRONTEND

El proyecto utiliza, entre otras:

```text
Angular
Bootstrap
Bootstrap Icons
Chart.js
ng2-charts
xlsx
```

Si `package.json` ya las contiene, **no vuelvas a instalarlas**.

Si falta alguna de las librerías de gráficos o Excel:

```cmd
npm install chart.js ng2-charts xlsx
```

---

# 17. INICIAR ANGULAR

Desde:

```text
inventario-frontend
```

ejecuta:

```cmd
ng serve
```

Angular levantará el servidor de desarrollo.

También puedes utilizar:

```cmd
npm start
```

si ese script existe en el `package.json`.

---

# 18. ABRIR LA APLICACIÓN

Cuando Angular termine:

```text
http://localhost:4200
```

Abre esa dirección en el navegador.

---

# 19. ORDEN CORRECTO PARA EJECUTAR TODO

Cada vez que quieras utilizar el proyecto:

## Primero

Oracle Database.

## Segundo

CMD #1:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-backend
mvnw.cmd spring-boot:run
```

## Tercero

CMD #2:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-frontend
ng serve
```

## Cuarto

Abrir:

```text
http://localhost:4200
```

---

# 20. RESUMEN VISUAL DEL ARRANQUE

```text
┌──────────────────────┐
│ Oracle Database XE   │
│ localhost:1521       │
│ XEPDB1                │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Spring Boot          │
│ localhost:8080       │
└──────────┬───────────┘
           │ HTTP/JSON
           ▼
┌──────────────────────┐
│ Angular              │
│ localhost:4200       │
└──────────────────────┘
```

---

# 21. RUTAS DEL FRONTEND

```text
/                       → Landing Page

/app                    → Dashboard / Estadísticas

/app/inventario         → Inventario

/app/inventario/nuevo   → Crear producto

/app/exportar           → Exportación Excel
```

---

# 22. ¿QUÉ HACE CADA PÁGINA?

## `/`

Landing Page.

Presenta:

- Qué es el sistema.
- Qué puede hacer.
- Consultas.
- CRUD.
- Categorías.
- Exportación.
- Acceso al sistema.

No contiene el Dashboard ni el Sidebar interno.

---

## `/app`

Dashboard.

Muestra:

- Total de productos.
- Estadísticas.
- Productos por categoría.
- Gráfico de torta.

---

## `/app/inventario`

Gestión de inventario.

Permite:

- Ver productos.
- Paginar.
- Buscar.
- Abrir detalle.
- Editar.
- Eliminar.

---

## `/app/inventario/nuevo`

Permite registrar productos.

---

## `/app/exportar`

Permite:

- Escribir una categoría.
- Seleccionar una categoría.
- Seleccionar varias categorías.
- Quitar categorías.
- Exportar a Excel.

---

# 23. CAMPOS DEL PRODUCTO

```text
ID
Número de inventario
Serial
Tipo
Marca
Estado
Cable
Categoría
Observación
```

El ID no se muestra como columna de la tabla principal, pero se utiliza internamente.

---

# 24. ESTADOS

El formulario actualmente permite:

```text
Excelente
Muy bueno
Bueno
Regular
Malo
```

---

# 25. REGLAS DE UNICIDAD

El backend comprueba que no se repita:

```text
Número de inventario
Serial
```

Por eso no se puede registrar dos veces el mismo número de inventario o el mismo serial.

---

# 26. CONSULTAS

El sistema puede consultar por:

```text
Número de inventario
Serial
Tipo
Marca
Estado
Categoría
```

Endpoints:

```text
GET /productos/numero/{numeroInventario}

GET /productos/serial/{serial}

GET /productos/tipo/{tipo}

GET /productos/marca/{marca}

GET /productos/estado/{estado}

GET /productos/categoria/{categoria}
```

---

# 27. CRUD

## Crear

```http
POST /productos
```

## Consultar

```http
GET /productos
```

## Obtener uno

```http
GET /productos/{id}
```

## Actualizar

```http
PUT /productos/{id}
```

## Eliminar

```http
DELETE /productos/{id}
```

---

# 28. ESTADÍSTICAS

```http
GET /productos/estadisticas
```

El backend puede proporcionar información como:

- Total de productos.
- Productos con cable.
- Productos sin cable.
- Cantidad de categorías.
- Conteo por estado.

El Dashboard utiliza esta información para mostrar indicadores y gráficos.

---

# 29. EXPORTACIONES

## Excel

```http
GET /productos/exportar/excel
```

## Excel por categoría

```http
GET /productos/exportar/excel/{categoria}
```

## PDF

```http
GET /productos/exportar/pdf
```

## PDF por categoría

```http
GET /productos/exportar/pdf/{categoria}
```

## CSV por categoría

```http
GET /productos/exportar/csv/{categoria}
```

---

# 30. EXPORTACIÓN DESDE EL FRONTEND

El frontend también puede generar:

```text
inventario.xlsx
```

Puede exportar:

```text
Todos
```

o:

```text
Cívica
```

o:

```text
Cívica + otra categoría
```

---

# 31. ESTRUCTURA DEL FRONTEND

```text
src/app/
│
├── layout/
│
├── models/
│   └── producto.model.ts
│
├── pages/
│   ├── landing/
│   ├── dashboard/
│   ├── productos/
│   ├── crear-producto/
│   ├── detalle-producto/
│   └── exportar/
│
├── services/
│   ├── producto.service.ts
│   └── categoria.service.ts
│
├── app.config.ts
└── app.routes.ts
```

---

# 32. ESTRUCTURA DE LA BASE DE DATOS DEL PROYECTO

La carpeta de instalación contiene:

```text
database/
├── 01_create_user.sql
├── 02_verify_connection.sql
└── README.md
```

## `01_create_user.sql`

Crea el usuario/esquema:

```text
INVENTARIO_APP
```

## `02_verify_connection.sql`

Comprueba que la conexión al esquema funciona.

---

# 33. ¿POR QUÉ CADA INSTALACIÓN TIENE SU PROPIO USUARIO?

La aplicación no debería depender de tu usuario personal de Oracle.

Por eso cada instalación puede crear:

```text
INVENTARIO_APP
```

dentro de su propia instalación de Oracle.

Así:

```text
Computador A
Oracle
└── INVENTARIO_APP

Computador B
Oracle
└── INVENTARIO_APP
```

Cada computadora tiene sus propios datos.

---

# 34. ¿QUÉ PASA CON LAS TABLAS?

No se incluyen datos personales tuyos en la instalación.

Al iniciar Spring Boot:

```text
INVENTARIO_APP
       ↓
Hibernate/JPA
       ↓
Entidades del proyecto
       ↓
Tablas necesarias
```

Con:

```properties
spring.jpa.hibernate.ddl-auto=update
```

Hibernate puede crear/actualizar las tablas del esquema.

---

# 35. INSTALACIÓN COMPLETA EN UNA COMPUTADORA NUEVA

Si una persona recibe el proyecto y nunca ha instalado nada, debe hacer:

## Paso 1

Instalar Oracle Database 21c XE.

## Paso 2

Instalar Java JDK.

Comprobar:

```cmd
java -version
```

## Paso 3

Instalar Node.js.

Comprobar:

```cmd
node -v
npm -v
```

## Paso 4

Instalar Angular CLI:

```cmd
npm install -g @angular/cli
```

## Paso 5

Copiar/clonar el proyecto.

## Paso 6

Crear el usuario Oracle:

```cmd
sqlplus / as sysdba
```

Después:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
```

Y:

```sql
@C:\RUTA\DEL\PROYECTO\database\01_create_user.sql
```

## Paso 7

Configurar:

```text
inventario-backend/src/main/resources/application.properties
```

## Paso 8

Abrir CMD en backend:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-backend
mvnw.cmd spring-boot:run
```

## Paso 9

Abrir otra CMD en frontend:

```cmd
cd C:\RUTA\DEL\PROYECTO\inventario-frontend
npm install
```

## Paso 10

Ejecutar:

```cmd
ng serve
```

## Paso 11

Abrir:

```text
http://localhost:4200
```

---

# 36. COMANDOS RÁPIDOS

## Java

```cmd
java -version
```

## Java Compiler

```cmd
javac -version
```

## Node

```cmd
node -v
```

## npm

```cmd
npm -v
```

## Angular CLI

```cmd
ng version
```

## Oracle SQL*Plus

```cmd
sqlplus / as sysdba
```

## Maven

```cmd
mvn -version
```

## Backend

```cmd
mvnw.cmd spring-boot:run
```

## Frontend

```cmd
ng serve
```

---

# 37. SOLUCIÓN DE PROBLEMAS

## Angular dice `ng is not recognized`

Instala Angular CLI:

```cmd
npm install -g @angular/cli
```

Cierra y vuelve a abrir CMD.

Comprueba:

```cmd
ng version
```

---

## `npm is not recognized`

Node.js no está instalado correctamente o no está en el PATH.

Comprueba:

```cmd
node -v
npm -v
```

---

## `java is not recognized`

Java no está instalado correctamente o no está en el PATH.

---

## `mvn is not recognized`

Si existe:

```text
mvnw.cmd
```

usa:

```cmd
mvnw.cmd spring-boot:run
```

No necesitas Maven global para usar el wrapper incluido por el proyecto.

---

## `sqlplus is not recognized`

Oracle XE o sus herramientas no están correctamente instaladas/configuradas.

---

## `ORA-01017`

Usuario o contraseña incorrectos.

---

## `ORA-12541`

El listener de Oracle no está disponible.

Comprueba:

```cmd
lsnrctl status
```

---

## `ERR_CONNECTION_REFUSED` desde Angular

Normalmente Spring Boot no está ejecutándose.

Comprueba:

```text
http://localhost:8080
```

y revisa la terminal del backend.

---

## Error 404

Comprueba:

```text
Ruta
Endpoint
Puerto
```

---

## Error 500

Revisa la consola de Spring Boot.

---

# 38. SEGURIDAD

Nunca publiques:

```text
Contraseñas de Oracle
Tokens
Claves privadas
Credenciales
```

El README no contiene ninguna contraseña real.

Cada persona que instala el proyecto debe elegir la suya.

---

# 39. CHECKLIST FINAL

Antes de ejecutar:

- [ ] Oracle Database 21c XE instalado.
- [ ] Java JDK instalado.
- [ ] Node.js instalado.
- [ ] npm funcionando.
- [ ] Angular CLI instalado.
- [ ] Proyecto descargado/clonado.
- [ ] Usuario `INVENTARIO_APP` creado.
- [ ] `application.properties` configurado.

Antes de usar la aplicación:

- [ ] Oracle funcionando.
- [ ] Backend iniciado en `8080`.
- [ ] Frontend iniciado en `4200`.

Después:

- [ ] Landing funciona.
- [ ] Dashboard funciona.
- [ ] Gráfico funciona.
- [ ] Inventario funciona.
- [ ] Crear producto funciona.
- [ ] Consultas funcionan.
- [ ] Editar funciona.
- [ ] Eliminar funciona.
- [ ] Exportar Excel funciona.

---

# 40. REFERENCIAS OFICIALES

Oracle Database 21c XE para Windows:

https://www.oracle.com/database/technologies/xe-downloads.html

Guía oficial de instalación Oracle XE 21c para Windows:

https://docs.oracle.com/en/database/oracle/oracle-database/21/xeinw/index.html

Instalación oficial de Angular CLI:

https://angular.dev/tools/cli/setup-local

---

# 41. RESUMEN

La aplicación necesita:

```text
ORACLE DATABASE 21c XE
        +
JAVA
        +
SPRING BOOT
        +
NODE.JS / NPM
        +
ANGULAR
```

Y se inicia en este orden:

```text
Oracle
  ↓
Spring Boot :8080
  ↓
Angular :4200
  ↓
http://localhost:4200
```

El proyecto crea un usuario Oracle independiente llamado:

```text
INVENTARIO_APP
```

para evitar depender de una cuenta personal.

La configuración de tablas queda automatizada mediante Hibernate/JPA mientras se mantenga:

```properties
spring.jpa.hibernate.ddl-auto=update
```

Esto permite que una persona nueva pueda instalar las herramientas, preparar su propio esquema Oracle y ejecutar el sistema sin utilizar la base de datos personal del desarrollador.
