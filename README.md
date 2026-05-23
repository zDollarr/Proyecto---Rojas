# JossLife – App de Vivero (Móvil)

Aplicación móvil de e-commerce para un vivero, desarrollada con React Native y Expo. Permite a los usuarios explorar el catálogo de productos, gestionar su carrito de compras y realizar pedidos. El dueño del vivero puede administrar el inventario, productos y pedidos desde la misma app.

Este proyecto fue desarrollado como parte de la materia de desarrollo móvil en el ITESZ, y está conectado a su contraparte de escritorio: [Vivero-PC---JossLife](https://github.com/zDollarr/Vivero-PC---JossLife).

***

## Funcionalidades

**Usuario / Cliente**
- Registro e inicio de sesión con Firebase Auth
- Exploración y búsqueda del catálogo de productos
- Gestión del carrito (agregar, modificar cantidad, eliminar)
- Registro y seguimiento de pedidos
- Gestión del perfil personal

**Dueño del Vivero**
- Gestión completa del inventario (CRUD de productos)
- Administración de pedidos recibidos
- Gestión de multimedia por producto

***

## Tech Stack

React Native · Expo · TypeScript · Firebase Firestore · Firebase Auth · React Navigation · React Context API

***

## Estructura del Proyecto

```
src/
├── components/       # Componentes reutilizables
├── context/          # Contextos globales (auth, carrito)
├── hooks/            # Hooks personalizados
├── navigation/       # Configuración de rutas
├── screens/          # Pantallas de la aplicación
├── services/         # Servicios de Firebase
├── types/            # Tipos e interfaces TypeScript
└── firebaseConfig.ts # Configuración de Firebase
```

***

## Instalación y Ejecución

### Requisitos previos
- Node.js instalado
- Expo Go instalado en tu dispositivo móvil o un emulador Android/iOS configurado

### Pasos

```bash
git clone https://github.com/zDollarr/Proyecto---Rojas.git
cd Proyecto---Rojas
npm install
npx expo start
```

> **Nota:** La app no cuenta con un build de producción (APK/IPA) por el momento.
> Para probarla se requiere correrla en modo desarrollo con Expo Go en un dispositivo
> físico o emulador. También necesitas configurar tus propias credenciales de Firebase
> en `src/firebaseConfig.ts`.

***

## Proyecto Relacionado

Este repositorio es la versión móvil del sistema. La versión de escritorio para administración del vivero se encuentra en:
[Vivero-PC---JossLife](https://github.com/zDollarr/Vivero-PC---JossLife)

***

## Autor

**Fernando Santos Gómez**
Ingeniería en Sistemas Computacionales –
[github.com/zDollarr](https://github.com/zDollarr)
