# 📅 GestorTurnos: API RESTful y Calendario de Turnos

[![Node.js](https://img.shields.io/badge/Node.js-18+-success?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-5.x-success?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-Powered-blue?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![Frontend-PlainJS](https://img.shields.io/badge/Frontend-Vanilla%20JS%20%2B%20CSS-yellowgreen?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![Deployment-Frontend](https://img.shields.io/badge/Frontend-GitHub%20Pages-informational?style=for-the-badge&logo=github)](https://pages.github.com/)
[![Deployment-Backend](https://img.shields.io/badge/Backend-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/)
[![Deployment-DB](https://img.shields.io/badge/Database-Aiven%20(MySQL)-00b39f?style=for-the-badge)](https://aiven.io/)

## 🌟 Descripción General

Este proyecto implementa una solución completa para la **gestión de turnos** mediante un **Backend API RESTful** (Node.js/Express) y un **Frontend de calendario** (Vanilla JavaScript).

El sistema utiliza una **arquitectura distribuida y desacoplada** para garantizar escalabilidad y una gestión de credenciales segura, separando las tres capas principales en distintos servicios de *cloud*.

---

## 🏗️ Arquitectura de Despliegue

La solución está desplegada en una arquitectura de tres capas utilizando servicios *multi-platform* dedicados:

| Componente | Plataforma | Tecnología Clave | Interconexión |
| :--- | :--- | :--- | :--- |
| **Frontend** | **GitHub Pages** | Vanilla JS / CSS | Consume la API del Backend desplegada en Vercel. |
| **Backend (API)** | **Vercel** | Node.js / Express | Lógica de negocio, se conecta a la base de datos. |
| **Base de Datos** | **Aiven** | MySQL | Servicio gestionado de persistencia de datos relacionales. |



---

## 🛠️ Tecnologías del Proyecto

### Backend (Node.js/Express)

* **`express`** (v5.1.0): Framework web para construir la API RESTful.
* **`mysql2`** (v3.15.3): Cliente para la conexión a MySQL (Aiven).
* **`dotenv`** (v17.2.3): Gestión de variables de entorno.
* **`cors`** (v2.8.5): Habilita peticiones *Cross-Origin* desde el Frontend.

### Frontend (docs)

* **Vanilla JavaScript (`/docs/js/app.js`):** Lógica del calendario, DOM y peticiones `fetch`.
* **CSS (`/docs/css/styles.css`):** Estilismo, diseño responsivo y *layout* del calendario basado en **Grid CSS** y la fuente *Inter*.
* **Assets (`/docs/assets/images/AWS.png`):** Logo utilizado en el encabezado.

---

## ⚙️ Primeros Pasos: Configuración y Ejecución Local

Estas instrucciones detallan cómo poner en marcha el **Backend API** localmente.

### Prerrequisitos

* Node.js (versión `>=18` recomendada)
* npm
* Acceso a las credenciales de la base de datos MySQL (Aiven o local)

### 1. Clonar e Instalar Dependencias

```bash
# Navega a tu directorio de backend
git clone <URL_DEL_REPOSITORIO>
cd GestorTurnos
npm install

### 2. Configurar Variables de Entorno
Crea un archivo `.env` en la raíz del directorio del Backend. Este archivo **nunca debe ser subido al repositorio**.

```env
DB_HOST="<HOST_DE_AIVEN>"
DB_USER="<USUARIO_DB_AIVEN>"
DB_PASSWORD="<CONTRASENA_DB_AIVEN>"
DB_DATABASE="<NOMBRE_DB>"
DB_PORT=3306
PORT=3000
```
### 3. Ejecutar el Servidor Backend

```bash
npm start
```

---

## 🔗 Configuración de Despliegue

### Backend Desplegado (Vercel)

Para que la API funcione correctamente en Vercel, debes configurar las siguientes variables de entorno en el panel de control de Vercel (Settings > Environment Variables), utilizando los valores de tu instancia MySQL en Aiven:

* `DB_HOST`
* `DB_USER`
* `DB_PASSWORD`
* `DB_DATABASE`
* `DB_PORT`

### Frontend Desplegado (GitHub Pages)

El Frontend está configurado para apuntar a la URL del Backend desplegado en Vercel. Si la URL cambia, debes actualizar la constante **`API_BASE`** en el archivo **`/docs/js/app.js`**:

```javascript
// /docs/js/app.js
const API_BASE = "[https://gestor-de-turnos-nine.vercel.app](https://gestor-de-turnos-nine.vercel.app)"; 
const API_URL = `${API_BASE}/api/shifts`;

---

## 📖 Endpoints de la API

Los turnos se gestionan a través del endpoint `/api/shifts`:

| Método | Endpoint | Descripción | Cuerpo (JSON Body) |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/shifts` | Obtiene todos los turnos. | N/A |
| `POST` | `/api/shifts` | Crea un nuevo turno. | `{ "date": "YYYY-MM-DD", "name": "Mañana" }` |
| `DELETE`| `/api/shifts/:id`| Elimina un turno específico por ID. | N/A |

---

## 🎨 Lógica de Visualización de Turnos

El Frontend utiliza la función `getShiftDisplay(name)` (definida en `/docs/js/app.js`) para mapear el nombre del turno a una representación visual concisa dentro del calendario:

| Nombre del Turno | Abreviatura | Estilos CSS (del *inline style* en el DOM) |
| :--- | :--- | :--- |
| **Mañana** | M | `background:#FFF699; color:#71685C;` |
| **Tarde** | T | `background:#F499C2; color:#6A0A34;` |
| **Noche** | N | `background:#7DCCC9; color:#096263;` |
| **Central** | C | `background:#6ECFF6; color:#393578;` |
| **Libre** | Libre | `background:#999999; color:#F8F8F8;` |
| **Vacaciones** | Vac | `background:#F6977A; color:#7D210F;` |

---

## 👥 Contribución

Si deseas contribuir al proyecto, sigue la guía a continuación:

1.  Haga un *fork* del repositorio.
2.  Cree una rama para su característica o corrección: `git checkout -b feature/nombre-de-la-feature`.
3.  Realice *commits* claros utilizando el estándar de **Conventional Commits** (e.g., `feat: añade endpoint de usuarios`).
4.  Empuje los cambios a su *fork*: `git push origin feature/nombre-de-la-feature`.
5.  Abra un **Pull Request** detallando los cambios.

## 📜 Licencia

Este proyecto está distribuido bajo la licencia [**MIT License**](https://opensource.org/licenses/MIT).