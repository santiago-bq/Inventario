import { Routes } from '@angular/router';

import { Landing } from './pages/landing/landing';
import { Layout } from './layout/layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Productos } from './pages/productos/productos';
import { CrearProducto } from './pages/crear-producto/crear-producto';
import { Exportar } from './pages/exportar/exportar';

export const routes: Routes = [

  // LANDING
  {
    path: '',
    component: Landing
  },

  // APLICACIÓN
  {
    path: 'app',
    component: Layout,

    children: [

      // Dashboard
      {
        path: '',
        component: Dashboard
      },

      // Inventario
      {
        path: 'inventario',
        component: Productos
      },

      // Crear producto
      {
        path: 'inventario/nuevo',
        component: CrearProducto
      },

      // Exportar
      {
        path: 'exportar',
        component: Exportar
      }

    ]

  }

];